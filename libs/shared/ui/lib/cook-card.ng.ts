import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CookBio } from './cook-bio.ng';
import { CookMotto } from './cook-motto.ng';
import { cookPicture } from './cook-picture';

/**
 * Dark horizontal block: photo left, bio right with the favorite spice, motto below (workshop, cohort).
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-cook-card',
  imports: [CookBio, CookMotto],
  template: `
    <div class="banner">
      <img
        [alt]="cookPicture.alt"
        [src]="cookPicture.uri"
        [srcset]="cookPicture.srcset"
        class="banner-picture"
        height="400"
        sizes="(max-width: 760px) calc(100vw - 88px), 300px"
      />
      <mc-cook-bio>
        <p class="spice">My favorite spice: <code>/charted-autopilot</code></p>
      </mc-cook-bio>
      <mc-cook-motto class="motto" />
    </div>
  `,
  styles: `
    .banner {
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 32px 48px;
      align-items: center;
      padding: 28px;
      border: 1px solid var(--mc-dark-line);
      border-radius: 24px;
      background: var(--mc-dark-surface);
      color: var(--mc-dark-text);
    }

    .banner-picture {
      width: 100%;
      height: auto;
      aspect-ratio: 1;
      object-fit: cover;
      object-position: 30% 20%;
      border-radius: 16px;
    }

    .motto {
      grid-column: 1 / -1;
      padding: 28px 4px 8px;
      border-top: 1px solid var(--mc-dark-line);
    }

    .spice {
      color: var(--mc-dark-muted);
      font-size: 17px;
    }

    .spice code {
      padding: 2px 8px;
      border: 1px solid var(--mc-dark-line-strong);
      border-radius: 6px;
      background: rgba(var(--mc-accent-rgb), 0.12);
      color: var(--mc-accent-bright);
      font-family: var(--mc-font-mono);
      font-size: 15px;
    }

    @media (max-width: 760px) {
      .banner {
        grid-template-columns: 1fr;
        gap: 24px;
      }

      .banner-picture {
        aspect-ratio: 4 / 3;
      }
    }
  `,
})
export class CookCard {
  protected readonly cookPicture = cookPicture;
}
