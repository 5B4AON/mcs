import { Component, inject } from '@angular/core';
import { InstallHintService } from '../../services/install-hint.service';
@Component({
  selector: 'app-help-ch-pwa',
  standalone: true,
  templateUrl: './help-ch-pwa.component.html',
  styles: [':host { display: contents; }'],
})
export class HelpChPwaComponent {
  readonly installHint = inject(InstallHintService);

  /** The note shown when the app is already installed (so nobody installs it twice), or null */
  get installedNote(): string | null {
    const installed = this.installHint.installed();
    if (!installed) return null;
    if (!installed.running) {
      const where = installed.kind === 'play' ? 'the Google Play app'
        : installed.kind === 'desktop' ? 'an installed desktop app' : 'an app on the Home screen';
      return `This device already has the app installed: it was last opened here as ${where}. Please open that instead of installing it again.`;
    }
    switch (installed.kind) {
      case 'play':
        return 'You are using the Google Play app, so it is already installed. Please do not add it to your Home screen as well.';
      case 'android-home':
        return 'You are using the app installed on your Home screen, so it is already installed. If the app is also offered on Google Play, please do not install it from there as well.';
      case 'ios-home':
        return 'You are using the app from your Home Screen, so it is already installed.';
      default:
        return 'You are using the installed app window, so it is already installed.';
    }
  }
}
