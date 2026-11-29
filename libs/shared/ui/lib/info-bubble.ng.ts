import {
  CdkConnectedOverlay,
  CdkOverlayOrigin,
  ConnectedPosition,
} from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  signal,
  viewChild,
} from '@angular/core';

let nextId = 0;

/**
 * A discreet "i" button that opens a bubble with a title and the projected content.
 * Closes on outside click and Escape.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-info-bubble',
  imports: [CdkConnectedOverlay, CdkOverlayOrigin],
  template: `
    <button
      #button
      #origin="cdkOverlayOrigin"
      cdkOverlayOrigin
      type="button"
      [attr.aria-label]="title()"
      [attr.aria-controls]="bubbleId"
      [attr.aria-expanded]="isOpen()"
      (click)="isOpen.set(!isOpen())"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5" />
        <circle class="dot" cx="12" cy="7.6" r="0.6" />
      </svg>
    </button>

    <ng-template
      cdkConnectedOverlay
      [cdkConnectedOverlayOrigin]="origin"
      [cdkConnectedOverlayOpen]="isOpen()"
      [cdkConnectedOverlayPositions]="positions"
      [cdkConnectedOverlayPush]="true"
      [cdkConnectedOverlayViewportMargin]="16"
      (overlayOutsideClick)="closeOnOutsideClick($event)"
      (overlayKeydown)="closeOnEscape($event)"
      (detach)="isOpen.set(false)"
    >
      <div
        class="bubble"
        role="dialog"
        [attr.aria-labelledby]="titleId"
        [id]="bubbleId"
      >
        <h4 [id]="titleId">{{ title() }}</h4>
        <ng-content />
      </div>
    </ng-template>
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
    button[aria-expanded='true'] {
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

  protected readonly isOpen = signal(false);
  protected readonly bubbleId = `mc-info-bubble-${nextId++}`;
  protected readonly titleId = `${this.bubbleId}-title`;
  protected readonly positions: ConnectedPosition[] = [
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'top',
      offsetY: 6,
    },
    {
      originX: 'start',
      originY: 'top',
      overlayX: 'start',
      overlayY: 'bottom',
      offsetY: -6,
    },
  ];

  private readonly _button =
    viewChild.required<ElementRef<HTMLButtonElement>>('button');

  /**
   * Clicking the button toggles the bubble on its own,
   * so it must not count as an outside click that closes it first.
   */
  protected closeOnOutsideClick(event: MouseEvent) {
    const target = event.target as Node | null;
    if (!this._button().nativeElement.contains(target)) {
      this.isOpen.set(false);
    }
  }

  protected closeOnEscape(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      this.isOpen.set(false);
      this._button().nativeElement.focus();
    }
  }
}
