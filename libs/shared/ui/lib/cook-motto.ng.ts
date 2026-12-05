import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * "// what I believe": Younes's motto, shared by the cook card and the home page.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-cook-motto',
  template: `
    <span class="mc-eyebrow">// what I believe</span>
    <p>
      It's easy to build software that works, and agents made it even easier.<br />
      It's harder to keep it working.<br />
      The real challenge is doing so at a predictable cost.<br />
      That takes <b>trust</b>: in your agents, in your tests, in your software,
      and in each other.
    </p>
  `,
  styles: `
    :host {
      display: block;
    }

    p {
      margin: 10px 0 0;
      color: var(--mc-dark-text);
      font-size: 18px;
      font-style: italic;
      line-height: 1.6;
    }

    b {
      color: var(--mc-accent-bright);
      font-weight: 600;
    }
  `,
})
export class CookMotto {}
