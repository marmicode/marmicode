import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { externalLinks } from '@marmicode/shared/router-helpers';
import {
  CookBio,
  CookMotto,
  createBasicPageInfo,
  NewsletterForm,
  PageComponent,
} from '@marmicode/shared/ui';
import { TODAY } from '@marmicode/shared/utils';
import { getUpcomingSessions } from '@marmicode/workshop/core';
import { WorkshopRepository } from '@marmicode/workshop/infra';
import { HomeHero } from './home-hero.ng';
import { HomeTiles } from './home-tiles.ng';
import { UpcomingSessionList } from './upcoming-session-list.ng';

/**
 * Dark home page, five sections: hero, what I believe, tiles, upcoming events,
 * and the closing block (short bio, newsletter form and contact link).
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-home-page',
  imports: [
    CookBio,
    CookMotto,
    HomeHero,
    HomeTiles,
    NewsletterForm,
    PageComponent,
    UpcomingSessionList,
  ],
  template: `
    <mc-page [info]="pageInfo">
      <mc-home-hero class="wrap" />

      <section class="wrap belief-section">
        <mc-cook-motto />
      </section>

      <section class="wrap tiles-section">
        <span class="mc-eyebrow">// what's cooking</span>
        <h2>Pick what you're hungry for.</h2>
        <mc-home-tiles />
      </section>

      <section class="wrap">
        <h2>Upcoming events</h2>
        <mc-upcoming-session-list [sessions]="upcomingSessions" />
      </section>

      <section class="wrap closing-section">
        <div class="closing mc-surface">
          <mc-cook-bio />
          <div class="newsletter">
            <h2>Fresh recipes in your inbox.</h2>
            <p>
              New articles, videos and workshop dates. No spam, just the sauce.
            </p>
            <mc-newsletter-form source="home" />
            <p class="contact">
              Workshop, coaching, or just a question?
              <a
                [href]="externalLinks.contactFormUrl"
                rel="noopener"
                target="_blank"
                >Contact me →</a
              >
            </p>
          </div>
        </div>
      </section>
    </mc-page>
  `,
  styles: `
    .wrap {
      width: min(1180px, 100% - 32px);
      margin-inline: auto;
    }

    section {
      padding: 72px 0;
    }

    .belief-section {
      padding: 24px 0;
    }

    .tiles-section {
      padding-top: 48px;
    }

    .closing-section {
      padding-bottom: 120px;
    }

    h2 {
      margin: 10px 0 0;
      font-size: clamp(30px, 4vw, 46px);
      font-weight: 700;
      letter-spacing: -0.035em;
      line-height: 1.08;
    }

    .closing {
      display: grid;
      grid-template-columns: 1fr minmax(0, 420px);
      gap: 32px 48px;
      align-items: center;
      padding: 28px;
      border-radius: 24px;
      color: var(--mc-dark-text);
    }

    .newsletter h2 {
      margin: 0 0 6px;
      font-size: 24px;
      letter-spacing: -0.025em;
      line-height: 1.2;
    }

    .newsletter p {
      margin: 0 0 20px;
      color: var(--mc-dark-muted);
    }

    .newsletter .contact {
      margin: 20px 0 0;
    }

    .contact a {
      color: var(--mc-dark-text);
      font-weight: 600;
      text-decoration: none;
      white-space: nowrap;
    }

    .contact a:hover {
      color: var(--mc-accent-bright);
    }

    .contact a:focus-visible {
      outline: 2px solid var(--mc-accent);
      outline-offset: 2px;
    }

    @media (max-width: 860px) {
      .closing {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class HomePage {
  protected readonly externalLinks = externalLinks;
  protected readonly upcomingSessions = getUpcomingSessions({
    workshops: inject(WorkshopRepository).getWorkshops(),
    today: inject(TODAY)(),
  }).slice(0, MAX_UPCOMING_SESSIONS);

  pageInfo = createBasicPageInfo({
    title: 'Trust, baked in',
    path: '/',
    description:
      'Workshops, courses, and coaching to help you build better Angular apps. Learn from a Google Developer Expert and eXtreme Programming coach.',
  });
}

const MAX_UPCOMING_SESSIONS = 5;
