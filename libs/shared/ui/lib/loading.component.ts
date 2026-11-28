import { ChangeDetectionStrategy, Component } from '@angular/core';
import { potStyles } from './pot-styles';

/**
 * The cooking Marmicode pot: the closed pot rattles, the lid tips open on its
 * right edge, the logo's syntax steam (`{`, `)`, `[`) puffs out and the lid
 * drops back.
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

      <!-- Steam: the logo's syntax characters, smaller and fainter as they rise. -->
      <g class="steam" aria-hidden="true">
        <g transform="translate(178 186) rotate(-22)" opacity="0.6">
          <text class="puff" font-size="104">&#123;</text>
        </g>
        <g transform="translate(150 118) rotate(25)" opacity="0.39">
          <text class="puff" font-size="82">)</text>
        </g>
        <g transform="translate(166 60) rotate(4)" opacity="0.2">
          <text class="puff" font-size="66">[</text>
        </g>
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

      .puff {
        fill: var(--mc-dark-text);
        font-family: var(--mc-font-mono);
        font-weight: 500;
        text-anchor: middle;
        dominant-baseline: central;
        opacity: 0;
        animation: steam 2.6s ease-out infinite;
      }

      .steam g:nth-child(2) .puff {
        animation-delay: 0.14s;
      }

      .steam g:nth-child(3) .puff {
        animation-delay: 0.28s;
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
        36% {
          opacity: 0;
          transform: translate(14px, 28px) scale(0.6);
        }
        50%,
        72% {
          opacity: 1;
          transform: translate(0, 0) scale(1);
        }
        86%,
        100% {
          opacity: 0;
          transform: translate(-8px, -20px) scale(1.05);
        }
      }

      @keyframes steam-fade {
        from {
          opacity: 0.25;
        }
        to {
          opacity: 1;
        }
      }

      /* Still pot: only the steam fades in and out. */
      @media (prefers-reduced-motion: reduce) {
        .pot,
        .lid {
          animation: none;
        }

        .puff {
          animation: steam-fade 1.3s ease-in-out infinite alternate;
        }
      }
    `,
  ],
})
export class LoadingComponent {}
