/**
 * Morse Code Studio
 */

import { Injectable, computed, signal } from '@angular/core';

/** The non-standard install prompt event of Chromium browsers */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** How the app is installed on this device */
export type InstalledKind = 'play' | 'android-home' | 'ios-home' | 'desktop';

/** What is known about an installed copy: `running` is true when this very page is the installed app */
export interface InstalledApp {
  kind: InstalledKind;
  running: boolean;
}

/** The device marker an installed app leaves, so a later browser tab on the same device can tell (the Home Screen app on iPhone has its own storage, so Safari cannot) */
export const INSTALLED_AS_KEY = 'mcsInstalledAs';

const KINDS: InstalledKind[] = ['play', 'android-home', 'ios-home', 'desktop'];
const isAndroidBrowser = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);

/**
 * Install Hint Service — knows whether the app is installed and whether the browser offers to install it.
 *
 * `installed` says how it is installed. When the page runs as the installed app (`display-mode: standalone`, or
 * `navigator.standalone` on iOS) that is certain: a launch from Google Play (a Trusted Web Activity) has an
 * `android-app://` referrer; other Android runs are a Home screen app, iOS a Home Screen app, anything else a
 * desktop app window. The app then leaves a marker in `localStorage` (`INSTALLED_AS_KEY`): installed apps and
 * Chrome share storage on Android and the desktop, so a later browser tab knows the app is already installed there.
 * The marker is dropped for Home screen and desktop copies when Chrome offers installation again (it only does
 * that when the app is not installed); a Play copy cannot be checked, so its marker stays.
 *
 * `canPrompt` is true when Chrome or Edge fires `beforeinstallprompt` and nothing says the app is installed;
 * Help 2.1 then shows an Install button that opens the browser's own dialog from a user click. Nothing is
 * installed without the user's action. iPhone and iPad have no such API: Help 2.2 gives the Share steps.
 */
@Injectable({ providedIn: 'root' })
export class InstallHintService {

  /** True when the app is already running as an installed app */
  readonly standalone: boolean;

  /** How the app is installed on this device, when known */
  readonly installed = signal<InstalledApp | null>(null);

  private readonly deferred = signal<BeforeInstallPromptEvent | null>(null);

  /** True when the browser can open its install dialog now and the app is not known to be installed */
  readonly canPrompt = computed(() => !this.standalone && this.deferred() !== null && this.installed() === null);

  constructor() {
    this.standalone = window.matchMedia('(display-mode: standalone)').matches
      || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const stored = this.readMarker();
    if (this.standalone) {
      const kind = this.runningKind(stored);
      this.writeMarker(kind);
      this.installed.set({ kind, running: true });
      return;
    }
    if (stored) this.installed.set({ kind: stored, running: false });

    window.addEventListener('beforeinstallprompt', (event) => {
      // Keeps the event so the Install button can open the dialog from a click
      event.preventDefault();
      this.deferred.set(event as BeforeInstallPromptEvent);
      // Chrome offers installation only when no Home screen or desktop copy exists: an old marker is stale
      const known = this.installed();
      if (known && known.kind !== 'play') {
        this.installed.set(null);
        this.writeMarker(null);
      }
    });
    window.addEventListener('appinstalled', () => {
      this.deferred.set(null);
      const kind: InstalledKind = isAndroidBrowser ? 'android-home' : 'desktop';
      this.writeMarker(kind);
      this.installed.set({ kind, running: false });
    });
  }

  /** Opens the browser's install dialog. Call it from a user click. */
  async install(): Promise<void> {
    const event = this.deferred();
    if (!event) return;
    // The event can be used once
    this.deferred.set(null);
    try {
      await event.prompt();
      await event.userChoice;
    } catch { /* dialog could not be shown */ }
  }

  private runningKind(stored: InstalledKind | null): InstalledKind {
    if ((navigator as Navigator & { standalone?: boolean }).standalone === true) return 'ios-home';
    if (isAndroidBrowser) {
      // The referrer can be empty after a reload: a known Play copy stays a Play copy
      return document.referrer.startsWith('android-app://') || stored === 'play' ? 'play' : 'android-home';
    }
    return 'desktop';
  }

  private readMarker(): InstalledKind | null {
    try {
      const value = localStorage.getItem(INSTALLED_AS_KEY) as InstalledKind | null;
      return value && KINDS.includes(value) ? value : null;
    } catch {
      return null;
    }
  }

  private writeMarker(kind: InstalledKind | null): void {
    try {
      if (kind) localStorage.setItem(INSTALLED_AS_KEY, kind);
      else localStorage.removeItem(INSTALLED_AS_KEY);
    } catch { /* storage unavailable */ }
  }
}
