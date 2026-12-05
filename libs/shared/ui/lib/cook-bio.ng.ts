import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Younes's bio: "// the cook" eyebrow, name, two sentences and the credential chips.
 * Projected content goes between the bio and the chips (e.g. the cook card's favorite spice).
 * Shared by the cook card and the home page closing block.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-cook-bio',
  template: `
    <span class="mc-eyebrow">// the cook</span>
    <h3>Younes Jaaidi</h3>
    <p>
      I'm a Software Cook who enjoys making agents whip code until tests pass.
    </p>
    <p>
      <b>Raised in the eXtreme Programming kitchen 20 years ago</b>, I've since
      coached dozens of teams (perhaps yours next) and trained thousands of
      developers to build that trust, with ingredients such as
      <b>Test-Driven Development</b>, <b>Charted Coding</b>, and
      <b>Collective Ownership</b>.
    </p>
    <ng-content />
    <ul class="chips">
      <li>Angular GDE</li>
      <li>Nx Champion</li>
      <li>XP coach</li>
      <li>Mediocre sailor ⛵</li>
    </ul>
  `,
  styles: `
    :host {
      display: block;
      color: var(--mc-dark-text);
    }

    h3 {
      margin: 10px 0 12px;
      font-size: clamp(30px, 4vw, 46px);
      font-weight: 700;
      letter-spacing: -0.035em;
      line-height: 1.08;
    }

    p {
      color: var(--mc-dark-muted);
      font-size: 17px;
    }

    b {
      color: var(--mc-dark-text);
      font-weight: 600;
    }

    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .chips li {
      padding: 6px 12px;
      border: 1px solid var(--mc-dark-line-strong);
      border-radius: 999px;
      color: var(--mc-dark-muted);
      font-size: 13px;
    }
  `,
})
export class CookBio {}
