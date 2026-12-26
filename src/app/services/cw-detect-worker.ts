/**
 * Morse Code Studio
 */

/**
 * Runs the CW detector (public/cw-detect-processor.js, an AudioWorklet
 * processor) in a plain Web Worker fed by a MediaStreamTrackProcessor, with no
 * AudioContext at all. Browsers keep an AudioContext started without a click
 * suspended (after a page reload audio restarts by itself), but reading the
 * microphone's samples has no such rule, so the detector listens at once.
 *
 * The worklet globals it uses (AudioWorkletProcessor with its port,
 * registerProcessor, sampleRate, currentFrame) are provided here; the
 * processor source is appended unchanged. The worker posts the processor's
 * own messages, plus `{ type: '__ready' }` once the first audio arrives. It
 * expects `{ __init: true, readable, channel }` (the processor's readable
 * stream, transferred) and passes every other message to the processor.
 * Pure, no Angular.
 */
const PRELUDE = `
let sampleRate = 48000;
let currentFrame = 0;
let __Proc = null;
class AudioWorkletProcessor {
  constructor() { this.port = { onmessage: null, postMessage: (m) => self.postMessage(m) }; }
}
function registerProcessor(name, cls) { __Proc = cls; }
`;

const RUNNER = `
let __proc = null;
const __early = [];
let __channel = 'both';
function __deliver(d) { if (__proc.port.onmessage) __proc.port.onmessage({ data: d }); }
self.onmessage = (e) => {
  const d = e.data;
  if (d && d.__init) { __channel = d.channel; __run(d.readable); return; }
  if (__proc) __deliver(d); else __early.push(d);
};
let __inter = new Float32Array(0);
function __plane(f, idx, n, ch, dst) {
  if (f.format === 'f32-planar') { f.copyTo(dst, { planeIndex: idx }); return; }
  if (f.format === 'f32') {
    if (__inter.length < n * ch) __inter = new Float32Array(n * ch);
    f.copyTo(__inter, { planeIndex: 0 });
    for (let j = 0; j < n; j++) dst[j] = __inter[j * ch + idx];
    return;
  }
  f.copyTo(dst, { planeIndex: idx, format: 'f32-planar' });
}
async function __run(readable) {
  const reader = readable.getReader();
  // The processor gets 128-sample blocks, as in an AudioWorklet
  const block = new Float32Array(128);
  const planes = [new Float32Array(0), new Float32Array(0)];
  let fill = 0;
  for (;;) {
    const { value: f, done } = await reader.read();
    if (done) break;
    try {
      if (!__proc) {
        sampleRate = f.sampleRate;
        __proc = new __Proc();
        for (const d of __early) __deliver(d);
        __early.length = 0;
        self.postMessage({ type: '__ready' });
      }
      const n = f.numberOfFrames, ch = f.numberOfChannels;
      // 'both' mixes left and right as Web Audio does ((L + R) / 2); a mono input serves every choice
      const pick = __channel === 'left' ? [0] : __channel === 'right' ? [Math.min(1, ch - 1)] : ch > 1 ? [0, 1] : [0];
      for (let i = 0; i < pick.length; i++) {
        if (planes[i].length < n) planes[i] = new Float32Array(n);
        __plane(f, pick[i], n, ch, planes[i]);
      }
      const a = planes[0], b = planes[1], mix = pick.length === 2;
      for (let j = 0; j < n; j++) {
        block[fill++] = mix ? 0.5 * (a[j] + b[j]) : a[j];
        if (fill === 128) { __proc.process([[block]]); currentFrame += 128; fill = 0; }
      }
    } finally {
      f.close();
    }
  }
}
`;

/**
 * The light (Video Decoder) runner: the same processor source, with its detector in light mode. The frames come
 * in one of two ways, and every other message (`{ wpm }`) is passed to the detector.
 *
 * Measured on the page: `{ __frame: true, t, v, rebase? }` (capture time in ms, the mean luma 0..1 of the detection
 * area, and `rebase` when the area was moved so its level is the new background).
 *
 * Read here (Chromium): `{ __init: true, readable, size, zoom, hold, echoMs }` with the camera track's frame stream
 * (transferred). `size` is the detection circle in percent of the picture's shorter side and `zoom` the digital zoom;
 * `{ __config, size, zoom }` changes them, `{ __rebase }` takes the next level as the new background and
 * `{ __hold }` says the app's own flashlight is lit (the level is then held, and for `echoMs` after). The worker posts
 * `__ready` at the first frame, `__second` (`fps`, `darkest` level) once a second and `__failed` when the frames
 * cannot be read. `{ __read: false }` stops reading and `{ __stop }` ends the worker.
 */
const LIGHT_RUNNER = `
let __det = null;
const __early = [];
function __make() {
  __det = new CwDetector({ onmessage: null, postMessage: (m) => self.postMessage(m) }, false, true);
  for (const d of __early) __det._onMessage(d);
  __early.length = 0;
  self.postMessage({ type: '__ready' });
}

// Each source of frames has its own clock: a new one carries on where the last one stopped
let __source = null, __offset = 0, __lastT = 0, __lastWall = 0;
function __feed(source, t, v, rebase) {
  const now = performance.now();
  if (source !== __source) {
    __offset = __source === null ? 0 : __lastT + (now - __lastWall) - t;
    __source = source;
  }
  __lastWall = now;
  __lastT = t + __offset;
  if (!__det) __make();
  __det.feedLight(__lastT, v, rebase);
}

let __reader = null, __size = 10, __zoom = 1, __rebase = false;
let __holding = false, __holdUntil = 0, __echoMs = 0, __clean = 0;
let __timer = 0, __since = 0, __count = 0, __darkest = 1;

let __buffer = null, __ctx = null;
const __GRID = 24;
function __inCircle(x, y, side) {
  const c = (side - 1) / 2;
  return (x - c) * (x - c) + (y - c) * (y - c) <= side * side / 4;
}
// Mean luma 0..1 of the circle in the middle of the frame (turning the picture does not move it)
async function __luma(f) {
  if (/^(I420A?|I422|I444|NV12)$/.test(f.format)) {
    // The first plane is the brightness itself; the colour planes need an even corner and size
    const r = f.visibleRect, short = Math.min(r.width, r.height);
    const side = Math.min(2 * Math.floor(short / 2), Math.max(4, 2 * Math.round(__size / 200 * short / __zoom)));
    const rect = { x: 2 * Math.floor((r.x + (r.width - side) / 2) / 2), y: 2 * Math.floor((r.y + (r.height - side) / 2) / 2), width: side, height: side };
    const bytes = f.allocationSize({ rect });
    if (!__buffer || __buffer.byteLength < bytes) __buffer = new Uint8Array(bytes);
    const plane = (await f.copyTo(__buffer, { rect }))[0];
    let sum = 0, n = 0;
    for (let y = 0; y < side; y++) {
      const row = plane.offset + y * plane.stride;
      for (let x = 0; x < side; x++) if (__inCircle(x, y, side)) { sum += __buffer[row + x]; n++; }
    }
    // Video-range luma runs from 16 to 235
    return f.colorSpace && f.colorSpace.fullRange ? sum / n / 255 : Math.min(1, (sum / n - 16) / 219);
  }
  // Other formats: through a small canvas
  if (!__ctx) __ctx = new OffscreenCanvas(__GRID, __GRID).getContext('2d', { willReadFrequently: true });
  const w = f.displayWidth, h = f.displayHeight;
  const d = Math.max(4, __size / 100 * Math.min(w, h) / __zoom);
  __ctx.drawImage(f, (w - d) / 2, (h - d) / 2, d, d, 0, 0, __GRID, __GRID);
  const data = __ctx.getImageData(0, 0, __GRID, __GRID).data;
  let sum = 0, n = 0;
  for (let y = 0; y < __GRID; y++) {
    for (let x = 0; x < __GRID; x++) {
      if (!__inCircle(x, y, __GRID)) continue;
      const i = 4 * (y * __GRID + x);
      sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      n++;
    }
  }
  return sum / n / 255;
}

function __cancel() {
  const reader = __reader;
  __reader = null;
  return reader ? reader.cancel().catch(() => {}) : Promise.resolve();
}

function __report() {
  const now = performance.now();
  self.postMessage({ type: '__second', fps: Math.round(__count * 1000 / (now - __since)), darkest: __count ? __darkest : 0 });
  __since = now; __count = 0; __darkest = 1;
}

async function __read(readable) {
  __cancel();
  const reader = __reader = readable.getReader();
  if (!__timer) { __since = performance.now(); __timer = setInterval(__report, 1000); }
  try {
    for (;;) {
      const { value: f, done } = await reader.read();
      if (done) return;
      let t, v;
      try {
        t = f.timestamp / 1000;
        v = await __luma(f);
      } finally {
        f.close();
      }
      if (reader !== __reader) return;
      if (__holding || performance.now() < __holdUntil) v = __clean || v;
      else __clean = v;
      __darkest = Math.min(__darkest, v);
      __count++;
      __feed(reader, t, v, __rebase);
      __rebase = false;
    }
  } catch {
    if (reader === __reader) self.postMessage({ type: '__failed' });
  }
}

self.onmessage = (e) => {
  const d = e.data;
  if (d.__frame) { __feed('page', d.t, d.v, d.rebase); return; }
  if (d.__init) {
    __size = d.size; __zoom = d.zoom; __holding = d.hold; __echoMs = d.echoMs;
    __read(d.readable);
  } else if (d.__config) {
    if (d.size !== __size || d.zoom !== __zoom) __rebase = true;
    __size = d.size; __zoom = d.zoom;
  } else if (d.__rebase) {
    __rebase = true;
  } else if (d.__hold !== undefined) {
    if (__holding && !d.__hold) __holdUntil = performance.now() + __echoMs;
    __holding = d.__hold;
  } else if (d.__read === false || d.__stop) {
    clearInterval(__timer);
    __timer = 0;
    __cancel().then(() => { if (d.__stop) self.close(); });
  } else if (__det) {
    __det._onMessage(d);
  } else {
    __early.push(d);
  }
};
`;

/** The whole worker script around the processor's source */
export function cwDetectWorkerSource(processorSource: string): string {
  return PRELUDE + '\n' + processorSource + '\n' + RUNNER;
}

/** The worker script of the light detector (Video Decoder): the processor's source with the light runner */
export function cwLightWorkerSource(processorSource: string): string {
  return PRELUDE + '\n' + processorSource + '\n' + LIGHT_RUNNER;
}

/** True where the detector can run without an AudioContext (Chromium browsers) */
export function canRunCwDetectWorker(): boolean {
  return typeof Worker !== 'undefined'
    && typeof (globalThis as { MediaStreamTrackProcessor?: unknown }).MediaStreamTrackProcessor === 'function';
}
