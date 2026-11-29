import { ChangeDetectionStrategy, Component } from '@angular/core';
import { potStyles } from './pot-styles';

/**
 * The sad Marmicode pot: an empty pot with its lid hovering open, glancing
 * around (and into itself) and blinking.
 *
 * Inline SVG drawn with the dark theme tokens, so it stays crisp at any size
 * and has no matte fringe on the dark background (unlike the old GIF).
 * Animations stop when the user prefers reduced motion.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-sad-pot',
  template: `
    <svg viewBox="0 0 600 360" role="img" aria-label="Sad Marmicode pot">
      <ellipse class="glow" cx="300" cy="350" rx="190" ry="9" />

      <!-- Lid: drawn around its center, then placed open on the right. -->
      <g transform="translate(500 229) rotate(45)">
        <g class="lid">
          <path
            class="metal"
            d="M-135 0 C-90 -72 90 -72 135 0 C90 -16 -90 -16 -135 0 Z"
          />
          <path
            class="shine"
            d="M58 -40 C84 -34 104 -22 116 -8 C98 -18 80 -26 56 -30 Z"
          />
          <circle class="knob" cy="-64" r="14" />
          <circle class="knob-shine" cx="4" cy="-68" r="5" />
        </g>
      </g>

      <!-- Pot. -->
      <path
        class="metal-dark"
        d="M150 240 L110 233 Q100 232 100 241 V251 Q100 259 110 259 L152 264 Z"
      />
      <path
        class="metal-dark"
        d="M450 240 L490 233 Q500 232 500 241 V251 Q500 259 490 259 L448 264 Z"
      />
      <path
        class="metal"
        d="M152 232 H448 L440 326 Q438 345 418 345 H182 Q162 345 160 326 Z"
      />
      <rect class="metal-dark" x="144" y="226" width="312" height="14" rx="7" />
      <path class="shine" d="M394 246 H430 L424 328 Z" />

      <!-- Face. -->
      <g class="brows">
        <path d="M242 262 Q258 252 278 250" />
        <path d="M358 262 Q342 252 322 250" />
      </g>
      <g class="eye">
        <circle class="white" cx="262" cy="282" r="17" />
        <g class="pupil">
          <circle cx="262" cy="282" r="8" />
          <circle class="glint" cx="265" cy="279" r="2.5" />
        </g>
      </g>
      <g class="eye">
        <circle class="white" cx="338" cy="282" r="17" />
        <g class="pupil">
          <circle cx="338" cy="282" r="8" />
          <circle class="glint" cx="341" cy="279" r="2.5" />
        </g>
      </g>
      <path class="mouth" d="M262 326 Q300 304 338 326" />
    </svg>
  `,
  styles: [
    potStyles,
    `
      :host {
        display: block;
      }

      .white,
      .glint {
        fill: var(--mc-dark-text);
      }

      .pupil {
        fill: var(--mc-dark-bg);
        animation: glance 7s ease-in-out infinite;
      }

      .eye {
        transform-box: fill-box;
        transform-origin: center;
        animation: blink 7s infinite;
      }

      .brows path,
      .mouth {
        fill: none;
        stroke: var(--mc-dark-text);
        stroke-linecap: round;
      }

      .brows path {
        stroke-width: 4;
        opacity: 0.85;
      }

      .mouth {
        stroke-width: 6;
      }

      .lid {
        animation: hover 2.4s ease-in-out infinite alternate;
      }

      /* Looks up at the lid, down into the empty pot, then at the visitor. */
      @keyframes glance {
        0%,
        18% {
          transform: translate(4px, -5px);
        }
        26%,
        50% {
          transform: translate(0, 5px);
        }
        58%,
        78% {
          transform: translate(-5px, 0);
        }
        86%,
        100% {
          transform: translate(4px, -5px);
        }
      }

      @keyframes blink {
        0%,
        21%,
        25%,
        84%,
        88%,
        91%,
        95%,
        100% {
          transform: scaleY(1);
        }
        23%,
        86%,
        93% {
          transform: scaleY(0.1);
        }
      }

      @keyframes hover {
        from {
          transform: translate(0, 0) rotate(0deg);
        }
        to {
          transform: translate(0, -10px) rotate(-8deg);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .pupil,
        .eye,
        .lid {
          animation: none;
        }
      }
    `,
  ],
})
export class SadPot {}
