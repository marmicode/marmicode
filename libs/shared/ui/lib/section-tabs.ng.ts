import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export interface SectionTab {
  /** The `id` of the section on the page. */
  fragment: string;
  label: string;
}

/**
 * Sticky in-page links to the page's sections, under the floating nav.
 * Scrolls horizontally when the tabs don't fit.
 * Start-aligned by default: set `--mc-section-tabs-margin-inline: auto` to center them.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-section-tabs',
  imports: [RouterLink],
  template: `
    <nav [attr.aria-label]="ariaLabel()">
      @for (tab of tabs(); track tab.fragment) {
        <a
          queryParamsHandling="preserve"
          [fragment]="tab.fragment"
          [routerLink]="[]"
          >{{ tab.label }}</a
        >
      }
    </nav>
  `,
  styles: `
    :host {
      position: sticky;
      top: 88px;
      z-index: 5;
      display: block;
    }

    nav {
      display: flex;
      gap: 4px;
      width: max-content;
      max-width: 100%;
      box-sizing: border-box;
      margin-inline: var(--mc-section-tabs-margin-inline, 0);
      padding: 4px;
      overflow-x: auto;
      border: 1px solid var(--mc-dark-line);
      border-radius: 14px;
      background: rgba(26, 17, 32, 0.88);
      backdrop-filter: blur(16px) saturate(150%);
      -webkit-backdrop-filter: blur(16px) saturate(150%);
      scrollbar-width: none;
    }

    a {
      padding: 8px 14px;
      border-radius: 10px;
      color: var(--mc-dark-muted);
      font-size: 14px;
      text-decoration: none;
      white-space: nowrap;
    }

    a:hover {
      background: rgba(255, 255, 255, 0.06);
      color: var(--mc-dark-text);
    }

    a:focus-visible {
      outline: 2px solid var(--mc-accent);
      outline-offset: -2px;
    }
  `,
})
export class SectionTabs {
  tabs = input.required<SectionTab[]>();
  ariaLabel = input.required<string>();
}
