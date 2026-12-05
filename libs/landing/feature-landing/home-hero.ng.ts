import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FROM_DRIFT_TO_TRUST_FOR_ANGULAR } from '@marmicode/cohort/core';
import {
  cohortRouterHelper,
  resourceSearchRouterHelper,
} from '@marmicode/shared/router-helpers';
import { Button, cookPicture, CookPortrait } from '@marmicode/shared/ui';

/**
 * Dark hero: "Trust, baked in.", first-person pitch, "by Younes Jaaidi" byline,
 * then one button (**Join the cohort**) and one text link (**Browse the library**).
 * Desktop: copy left, Younes's photo right, without its name tag as the byline already names him.
 * Mobile: no photo, a small avatar in the byline instead.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-home-hero',
  imports: [Button, CookPortrait, RouterLink],
  template: `
    <div>
      <h1>Trust, <span class="baked">baked in.</span></h1>
      <p class="pitch">
        I help teams ship with confidence while agents write the code. Through
        training, coaching and free recipes.
      </p>
      <p class="byline">
        <img class="face" [src]="cookPicture.avatarUri" alt="" />
        <span>by <b>Younes Jaaidi</b> · Angular GDE · Nx Champion</span>
      </p>
      <div class="actions">
        <a mcButton [routerLink]="cohortRouterHelper.detail(cohort.id)">
          Join the cohort
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </a>
        <a class="link" [routerLink]="resourceSearchRouterHelper.library()">
          Browse the library →
        </a>
      </div>
    </div>

    <mc-cook-portrait class="portrait" [nameTag]="false" />
  `,
  styles: `
    :host {
      /* Amber, like the fairy lights in the photo. */
      --mc-warm: #f6b26b;

      display: grid;
      position: relative;
      z-index: 1;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
      align-items: center;
      gap: 56px;
      /* With the app's offset for the floating nav, the content starts ~152px from the top. */
      padding: 72px 0 48px;
    }

    h1 {
      margin: 0 0 20px;
      font-size: clamp(46px, 6.4vw, 84px);
      font-weight: 700;
      letter-spacing: -0.045em;
      line-height: 0.98;
    }

    .baked {
      background: linear-gradient(
        100deg,
        rgb(var(--mc-violet-rgb)) 0%,
        #d98bb0 45%,
        var(--mc-warm) 100%
      );
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }

    .pitch {
      max-width: 46ch;
      margin: 0 0 32px;
      color: var(--mc-dark-muted);
      font-size: clamp(17px, 2vw, 20px);
    }

    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 24px;
    }

    .link {
      color: var(--mc-dark-text);
      font-weight: 600;
      text-decoration: none;
    }

    .link:hover {
      color: var(--mc-accent-bright);
    }

    .link:focus-visible {
      outline: 2px solid var(--mc-accent);
      outline-offset: 2px;
    }

    svg {
      flex: none;
      width: 18px;
      height: 18px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .byline {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: -16px 0 28px;
      color: var(--mc-dark-muted);
      font-size: 14px;
    }

    .byline b {
      color: var(--mc-dark-text);
      font-weight: 600;
    }

    /* Avatar: mobile only, where the photo is hidden. */
    .face {
      display: none;
      flex: none;
      width: 28px;
      height: 28px;
      border-radius: 50%;
    }

    @media (max-width: 860px) {
      :host {
        display: block;
      }

      .face {
        display: block;
      }

      .portrait {
        display: none;
      }
    }
  `,
})
export class HomeHero {
  protected readonly cookPicture = cookPicture;
  protected readonly cohort = FROM_DRIFT_TO_TRUST_FOR_ANGULAR;
  protected readonly cohortRouterHelper = cohortRouterHelper;
  protected readonly resourceSearchRouterHelper = resourceSearchRouterHelper;
}
