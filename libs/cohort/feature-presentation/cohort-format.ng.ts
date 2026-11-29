import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cohort } from '@marmicode/cohort/core';
import { COHORT_LABELS } from './cohort-presentation.i18n';

/**
 * How the cohort is organized at a glance, as a timeline with two rows:
 * - the video course before week 1, then a live session every week,
 * - the private community all along.
 *
 * Each week links to its program in the route.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-cohort-format',
  imports: [RouterLink],
  template: `
    <ol class="timeline" [style.--week-count]="schedule().weeks.length">
      <li class="video-course">
        <div class="cell mc-surface">
          <span class="when">{{ schedule().videoCourse.when }}</span>
          <span class="emoji" aria-hidden="true">{{
            schedule().videoCourse.emoji
          }}</span>
          <span class="title">{{ schedule().videoCourse.label }}</span>
          <span class="description">{{
            schedule().videoCourse.description
          }}</span>
        </div>
      </li>

      @for (week of schedule().weeks; track $index) {
        @let number = $index + 1;
        <li
          class="week"
          [style.--progress]="$index / (schedule().weeks.length - 1)"
        >
          <a
            class="cell mc-surface mc-surface-interactive"
            [routerLink]="[]"
            [fragment]="'week-' + number"
          >
            <span class="head">
              <span class="when">{{ labels.week }} {{ number }}</span>
              <span class="live-label"
                >{{ schedule().liveSession.duration
                }}<span class="visually-hidden">
                  {{ liveSessionLabel() }}</span
                ></span
              >
            </span>
            <span class="emoji" aria-hidden="true">{{ week.emoji }}</span>
            <span class="title">{{ week.title }}</span>
          </a>
        </li>
      }

      <li class="community">
        <div class="cell mc-surface">
          <span class="emoji" aria-hidden="true">{{
            schedule().community.emoji
          }}</span>
          <span class="title">{{ schedule().community.label }}</span>
          <span class="description">{{
            schedule().community.description
          }}</span>
          <span class="when">{{ schedule().community.when }}</span>
        </div>
      </li>
    </ol>
  `,
  styles: `
    :host {
      display: block;
    }

    /*
     * One column before week 1, then one column per week.
     * The community runs under everything.
     */
    .timeline {
      display: grid;
      grid-template-columns: repeat(
        calc(var(--week-count) + 1),
        minmax(0, 1fr)
      );
      gap: 12px;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .week {
      display: flex;
      /* From drift (violet) to trust (accent). */
      --week-color: color-mix(
        in oklab,
        rgb(var(--mc-accent-rgb)) calc(var(--progress) * 100%),
        rgb(var(--mc-violet-rgb))
      );
    }

    .video-course {
      display: flex;
    }

    .community {
      grid-column: 1 / -1;
    }

    .cell {
      position: relative;
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 8px;
      overflow: hidden;
      padding: 16px;
      border-radius: 16px;
      color: var(--mc-dark-text);
      text-decoration: none;
    }

    .week .cell {
      border-top: 3px solid var(--week-color);
    }

    .week .cell:focus-visible {
      outline: 2px solid var(--mc-accent);
      outline-offset: 2px;
    }

    .video-course .cell {
      border-style: dashed;
      border-color: rgba(var(--mc-violet-rgb), 0.5);
    }

    .when {
      color: var(--mc-accent);
      font-family: var(--mc-font-mono);
      font-size: 12px;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .week .when {
      color: var(--week-color);
    }

    .emoji {
      font-size: 26px;
      line-height: 1;
    }

    .title {
      font-size: 15.5px;
      font-weight: 600;
      letter-spacing: -0.01em;
      line-height: 1.3;
      text-wrap: balance;
    }

    .description {
      color: var(--mc-dark-muted);
      font-size: 14px;
      line-height: 1.4;
    }

    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
    }

    /* The duration of each live session, e.g. "3 h". */
    .live-label {
      flex: none;
      padding: 2px 8px;
      border: 1px solid color-mix(in oklab, var(--week-color) 60%, transparent);
      border-radius: 999px;
      background: color-mix(in oklab, var(--week-color) 18%, transparent);
      font-family: var(--mc-font-mono);
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }

    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    /* The community runs under everything, as a single line. */
    .community .cell {
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 14px;
      padding: 14px 20px;
      border-color: rgba(var(--mc-accent-rgb), 0.3);
      background:
        linear-gradient(
          90deg,
          rgba(var(--mc-violet-rgb), 0.16),
          rgba(var(--mc-accent-rgb), 0.16)
        ),
        var(--mc-dark-surface);
    }

    .community .emoji {
      font-size: 22px;
    }

    .community .when {
      margin-left: auto;
    }

    /* Too narrow for seven columns: the video course first, then the weeks, two by two. */
    @media (max-width: 760px) {
      .timeline {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
      }

      .video-course {
        grid-column: 1 / -1;
      }

      .cell {
        padding: 14px;
      }

      .community .when {
        margin-left: 0;
        flex-basis: 100%;
      }
    }
  `,
})
export class CohortFormat {
  schedule = input.required<Cohort['schedule']>();

  protected labels = COHORT_LABELS;

  /* Read after the duration, e.g. "live session". */
  protected liveSessionLabel = computed(() =>
    this.schedule().liveSession.label.toLowerCase(),
  );
}
