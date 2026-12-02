/**
 * Morse Code Studio
 */

import { Component, inject } from '@angular/core';
import { FlashlightOutputService } from '../../services/flashlight-output.service';

/**
 * `app-flashlight-screen`: the whole-screen method of the Flashlight Output. A white layer over everything
 * (clicks pass through it) that is there only while a key or character is being flashed.
 */
@Component({
  selector: 'app-flashlight-screen',
  standalone: true,
  template: `@if (flashlight.screenOn()) { <div class="flashlight-screen" aria-hidden="true"></div> }`,
  styles: [`
    .flashlight-screen {
      position: fixed;
      inset: 0;
      background: #fff;
      z-index: 100000;
      pointer-events: none;
    }
  `],
})
export class FlashlightScreenComponent {
  readonly flashlight = inject(FlashlightOutputService);
}
