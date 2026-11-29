import { ChangeDetectionStrategy, Component } from '@angular/core';
import { SadPot } from './sad-pot.ng';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-error',
  imports: [SadPot],
  template: `<mc-sad-pot class="error-animation" />
    <div class="error-message">
      <ng-content></ng-content>
    </div> `,
  styles: [
    `
      :host {
        display: flex;
        max-width: 100%;
        flex-direction: column;
        align-items: center;
      }

      .error-animation {
        max-width: 500px;
        width: 100%;
        margin-bottom: 20px;
      }

      .error-message {
        font-family: Roboto, Helvetica, Arial, sans-serif;
        font-size: 2em;
        font-weight: 300;
        line-height: 1.2;
        text-align: center;
      }
    `,
  ],
  standalone: true,
})
export class ErrorComponent {}
