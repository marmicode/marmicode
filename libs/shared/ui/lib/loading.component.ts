import { ChangeDetectionStrategy, Component } from '@angular/core';
import { potStyles } from './pot-styles';

/**
 * The cooking Marmicode pot: the closed pot rattles, the lid tips open on its
 * right edge, steam curls out and the lid drops back.
 *
 * Inline SVG drawn with the dark theme tokens (see `mc-sad-pot`).
 * Animations stop when the user prefers reduced motion.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-loading',
  template: `
    <svg viewBox="0 0 600 360" role="img" aria-label="Loading">
      <ellipse class="glow" cx="300" cy="350" rx="190" ry="9" />

      <g class="steam">
        <path d="M190 222 c-14 -14 14 -26 0 -40 s14 -26 0 -40" />
        <path d="M222 222 c-14 -14 14 -26 0 -40 s14 -26 0 -40" />
        <path d="M254 222 c-14 -14 14 -26 0 -40 s14 -26 0 -40" />
      </g>

      <g class="pot">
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
        <rect
          class="metal-dark"
          x="144"
          y="226"
          width="312"
          height="14"
          rx="7"
        />
        <path class="shine" d="M394 246 H430 L424 328 Z" />

        <!-- Lid: drawn from its hinge (the rim's right end). -->
        <g transform="translate(454 226)">
          <g class="lid">
            <path class="metal" d="M-296 -8 C-244 -82 -56 -82 -4 -8 Z" />
            <rect
              class="metal-dark"
              x="-312"
              y="-12"
              width="312"
              height="12"
              rx="6"
            />
            <path
              class="shine"
              d="M-74 -50 C-50 -42 -32 -30 -22 -16 C-42 -28 -58 -36 -78 -42 Z"
            />
            <circle class="knob" cx="-150" cy="-74" r="14" />
            <circle class="knob-shine" cx="-146" cy="-78" r="5" />
          </g>
        </g>
      </g>
    </svg>
  `,
  styles: [
    potStyles,
    `
      :host {
        display: block;
        width: min(300px, 100%);
        margin-inline: auto;
      }

      .pot {
        transform-box: fill-box;
        transform-origin: 50% 100%;
        animation: rattle 2.6s ease-in-out infinite;
      }

      .lid {
        animation: lift 2.6s ease-in-out infinite;
      }

      .steam path {
        fill: none;
        stroke: var(--mc-dark-text);
        stroke-width: 5;
        stroke-linecap: round;
        opacity: 0;
        animation: steam 2.6s ease-out infinite;
      }

      .steam path:nth-child(2) {
        animation-delay: 0.12s;
      }

      .steam path:nth-child(3) {
        animation-delay: 0.24s;
      }

      @keyframes rattle {
        0%,
        30%,
        100% {
          transform: rotate(0deg);
        }
        5%,
        15% {
          transform: rotate(-1.2deg);
        }
        10%,
        20% {
          transform: rotate(1.2deg);
        }
        25% {
          transform: rotate(-0.6deg);
        }
      }

      @keyframes lift {
        0%,
        10%,
        20%,
        30%,
        88%,
        100% {
          transform: translate(0, 0) rotate(0deg);
        }
        5%,
        15% {
          transform: translate(0, -6px) rotate(2deg);
        }
        25% {
          transform: translate(0, -3px) rotate(1deg);
        }
        42% {
          transform: translate(0, -12px) rotate(22deg);
        }
        72% {
          transform: translate(0, -10px) rotate(19deg);
        }
      }

      @keyframes steam {
        0%,
        38% {
          opacity: 0;
          transform: translate(0, 10px);
        }
        52% {
          opacity: 0.7;
          transform: translate(-14px, -12px);
        }
        82%,
        100% {
          opacity: 0;
          transform: translate(-56px, -64px);
        }
      }

      @keyframes steam-fade {
        from {
          opacity: 0.15;
        }
        to {
          opacity: 0.7;
        }
      }

      /* Still pot: only the steam fades in and out. */
      @media (prefers-reduced-motion: reduce) {
        .pot,
        .lid {
          animation: none;
        }

        .steam path {
          animation: steam-fade 1.3s ease-in-out infinite alternate;
        }
      }
    `,
  ],
})
export class LoadingComponent {}
