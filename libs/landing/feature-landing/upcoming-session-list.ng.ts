import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  trainingRouterHelper,
  workshopRouterHelper,
} from '@marmicode/shared/router-helpers';
import { Badge } from '@marmicode/shared/ui';
import { UpcomingSession } from '@marmicode/workshop/core';
import { formatSessionDates } from '@marmicode/workshop/ui';

/**
 * One row per workshop: its title, then one chip per session ("Jan 5–7 [FR]", "Jan 12–14 [EN]").
 * Language versions of the same workshop share a row thanks to `Workshop.groupId`,
 * and each chip links to the page of its own language version.
 * Empty list: "No public session scheduled right now." + link to /trainings.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-upcoming-session-list',
  imports: [Badge, RouterLink],
  template: `
    @if (rows().length === 0) {
      <p class="empty">
        No public session scheduled right now.
        <a [routerLink]="trainingRouterHelper.list()">See all trainings →</a>
      </p>
    } @else {
      <ul>
        @for (row of rows(); track row.key) {
          <li class="row">
            <h3 [attr.lang]="row.language">{{ row.title }}</h3>
            <div class="sessions">
              @for (session of row.sessions; track session.key) {
                <a
                  class="session"
                  [attr.aria-label]="session.label"
                  [attr.hreflang]="session.language"
                  [routerLink]="session.route"
                >
                  <time [attr.datetime]="session.startDate">{{
                    session.dates
                  }}</time>
                  <mc-badge>{{ session.languageCode }}</mc-badge>
                </a>
              }
            </div>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
      margin-top: 32px;
    }

    .empty {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 12px;
      margin: 0;
      padding: 24px;
      border: 1px dashed var(--mc-dark-line-strong);
      border-radius: 20px;
      color: var(--mc-dark-muted);
    }

    .empty a {
      color: var(--mc-dark-text);
      font-weight: 600;
      text-decoration: none;
    }

    .empty a:hover {
      color: var(--mc-accent-bright);
    }

    ul {
      margin: 0;
      padding: 0;
      overflow: hidden;
      border: 1px solid var(--mc-dark-line);
      border-radius: 20px;
      list-style: none;
    }

    li + li {
      border-top: 1px solid var(--mc-dark-line);
    }

    .row {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 12px 20px;
      align-items: center;
      padding: 18px 24px;
      color: var(--mc-dark-text);
    }

    h3 {
      margin: 0;
      font-size: 17px;
      font-weight: 600;
    }

    .sessions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .session {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 8px 8px 14px;
      border: 1px solid var(--mc-dark-line-strong);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.04);
      text-decoration: none;
      transition: border-color 0.2s;
    }

    .session:hover {
      border-color: rgba(var(--mc-accent-rgb), 0.6);
    }

    .session:focus-visible {
      outline: 2px solid var(--mc-accent);
      outline-offset: 2px;
    }

    time {
      color: var(--mc-accent);
      font-family: var(--mc-font-mono);
      font-size: 13px;
      white-space: nowrap;
    }

    @media (max-width: 600px) {
      .row {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class UpcomingSessionList {
  sessions = input.required<UpcomingSession[]>();

  protected readonly trainingRouterHelper = trainingRouterHelper;

  protected readonly rows = computed(() =>
    groupByWorkshop(this.sessions()).map(({ groupId, sessions }) => {
      /* The page is in English: prefer the English title when that version has a session. */
      const { workshop: titleWorkshop } =
        sessions.find(({ workshop }) => workshop.language === 'en') ??
        sessions[0];
      return {
        key: groupId,
        language: titleWorkshop.language,
        title: titleWorkshop.shortTitle,
        sessions: sessions.map(({ workshop, session }) => {
          const dates = formatSessionDates({
            session,
            language: 'en',
            short: true,
          });
          const languageCode = workshop.language.toUpperCase();
          return {
            key: `${workshop.id}-${session.startDate}`,
            dates,
            /* Starts like the visible text, then tells which workshop page the chip opens. */
            label: `${dates} ${languageCode} · ${workshop.shortTitle}`,
            language: workshop.language,
            languageCode,
            route: workshopRouterHelper.detail(workshop.id),
            startDate: session.startDate,
          };
        }),
      };
    }),
  );
}

/**
 * Groups the sessions of the language versions of the same workshop (same `groupId`),
 * keeping the order of the sessions: groups are ordered by their first session.
 * A workshop without a `groupId` is its own group.
 */
function groupByWorkshop(
  upcomingSessions: UpcomingSession[],
): Array<{ groupId: string; sessions: UpcomingSession[] }> {
  const groups = new Map<string, UpcomingSession[]>();
  for (const upcomingSession of upcomingSessions) {
    const { workshop } = upcomingSession;
    const groupId = workshop.groupId ?? workshop.id;
    groups.set(groupId, [...(groups.get(groupId) ?? []), upcomingSession]);
  }
  return Array.from(groups, ([groupId, sessions]) => ({ groupId, sessions }));
}
