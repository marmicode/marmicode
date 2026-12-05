import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { cookPicture } from './cook-picture';

/**
 * Younes's photo card, shared by the home and coaching heroes so both show the same picture.
 * The overlapping name tag is on by default; the home hero turns it off as its byline already names him.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-cook-portrait',
  template: `
    <figure>
      <img
        [alt]="cookPicture.alt"
        [height]="cookPicture.height"
        [src]="cookPicture.uri"
        [srcset]="cookPicture.srcset"
        [width]="cookPicture.width"
        sizes="(max-width: 900px) calc(100vw - 32px), 480px"
      />
      @if (nameTag()) {
        <figcaption class="name-tag">
          <b>Younes Jaaidi</b>
          <small>Software Cook · Angular GDE · Nx Champion</small>
        </figcaption>
      }
    </figure>
  `,
  styles: `
    :host {
      /* Amber, like the fairy lights in the photo. */
      --mc-warm-rgb: 246, 178, 107;

      display: block;
    }

    figure {
      position: relative;
      margin: 0;
    }

    /* Amber glow behind the card. */
    figure::before {
      content: '';
      position: absolute;
      z-index: -1;
      inset: -18%;
      background: radial-gradient(
        closest-side,
        rgba(var(--mc-warm-rgb), 0.14),
        transparent
      );
      pointer-events: none;
    }

    /* The whole kitchen, not a close-up. */
    img {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 5 / 4;
      object-fit: cover;
      object-position: 50% 30%;
      border: 1px solid var(--mc-dark-line-strong);
      border-radius: 20px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
    }

    .name-tag {
      position: absolute;
      bottom: 16px;
      left: 16px;
      padding: 10px 16px;
      border: 1px solid var(--mc-dark-line-strong);
      border-radius: 14px;
      background: rgba(26, 17, 32, 0.82);
      backdrop-filter: blur(10px);
    }

    .name-tag b {
      display: block;
      color: var(--mc-dark-text);
      font-size: 15px;
      font-weight: 600;
    }

    .name-tag small {
      color: var(--mc-dark-muted);
      font-size: 13px;
    }
  `,
})
export class CookPortrait {
  nameTag = input(true);

  protected readonly cookPicture = cookPicture;
}
