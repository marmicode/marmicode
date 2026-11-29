import { ChangeDetectionStrategy, Component, input } from '@angular/core';

let nextId = 0;

/**
 * A discreet "i" button that opens a bubble with a title and the projected content.
 *
 * Built on the native popover API, so it works as soon as the HTML is there
 * (even before hydration), and the browser handles light dismiss, Escape and the expanded state.
 * Anchored under the button where CSS anchor positioning is supported,
 * centered in the viewport otherwise.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-info-bubble',
  template: `
    <button
      type="button"
      [attr.aria-label]="title()"
      [attr.popovertarget]="bubbleId"
      [style.anchor-name]="anchorName"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5" />
        <circle class="dot" cx="12" cy="7.6" r="0.6" />
      </svg>
    </button>

    <div
      class="bubble"
      popover
      role="dialog"
      [attr.aria-labelledby]="titleId"
      [id]="bubbleId"
      [style.position-anchor]="anchorName"
    >
      <h4 [id]="titleId">{{ title() }}</h4>
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: inline-flex;
    }

    button {
      all: unset;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      /* Small icon, comfortable touch target. */
      width: 36px;
      height: 36px;
      border-radius: 50%;
      color: var(--mc-dark-muted);
      cursor: pointer;
      transition:
        background 0.2s,
        color 0.2s;
    }

    button:hover,
    button:has(+ .bubble:popover-open) {
      background: rgba(255, 255, 255, 0.06);
      color: var(--mc-dark-text);
    }

    button:focus-visible {
      outline: 2px solid var(--mc-accent);
      outline-offset: 1px;
    }

    svg {
      width: 20px;
      height: 20px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
    }

    .dot {
      fill: currentColor;
    }

    .bubble {
      width: min(360px, calc(100vw - 32px));
      box-sizing: border-box;
      margin: auto;
      padding: 16px 18px;
      border: 1px solid var(--mc-dark-line-strong);
      border-radius: 14px;
      background: var(--mc-dark-surface);
      box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);
      color: var(--mc-dark-text);
      font-family: var(--mc-font-sans);
      font-size: 15px;
      line-height: 1.5;
    }

    .bubble::backdrop {
      background: transparent;
    }

    /* Under the button, flipped when there is no room. */
    @supports (position-area: bottom) {
      .bubble {
        inset: auto;
        margin: 6px 0;
        position-area: bottom span-right;
        position-try-fallbacks:
          bottom span-left,
          top span-right,
          top span-left;
      }

      /* Too narrow to fit next to the button: full width, with a gutter. */
      @media (max-width: 720px) {
        .bubble {
          width: auto;
          margin: 6px 16px;
          position-area: bottom span-all;
          position-try-fallbacks: top span-all;
        }
      }
    }

    h4 {
      margin: 0 0 8px;
      font-size: 16px;
      font-weight: 600;
    }

    .bubble ::ng-deep p {
      margin: 0 0 8px;
      color: var(--mc-dark-muted);
    }

    .bubble ::ng-deep p:last-child {
      margin-bottom: 0;
    }
  `,
})
export class InfoBubble {
  /** The bubble's heading, also the button's accessible name. */
  title = input.required<string>();

  protected readonly bubbleId = `mc-info-bubble-${nextId++}`;
  protected readonly titleId = `${this.bubbleId}-title`;
  protected readonly anchorName = `--${this.bubbleId}`;
}
