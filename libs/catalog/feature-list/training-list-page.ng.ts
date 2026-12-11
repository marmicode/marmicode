import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FROM_DRIFT_TO_TRUST_FOR_ANGULAR } from '@marmicode/cohort/core';
import {
  externalLinks,
  trainingRouterHelper,
} from '@marmicode/shared/router-helpers';
import {
  createBasicPageInfo,
  CtaBand,
  InfoBubble,
  NewsletterBand,
  PageComponent,
  PageHeader,
  SectionTab,
  SectionTabs,
} from '@marmicode/shared/ui';
import { TODAY } from '@marmicode/shared/utils';
import { TrainingFormat, TrainingLanguage } from '@marmicode/training/core';
import {
  TRAINING_FORMAT_DESCRIPTIONS,
  TRAINING_FORMAT_EMOJIS,
  TrainingTile,
  TrainingTileData,
} from '@marmicode/training/ui';
import { WorkshopRepository } from '@marmicode/workshop/infra';
import {
  PRAGMATIC_ANGULAR_TESTING_VIDEO_COURSE,
  pickVersion,
  toTrainingOffers,
} from './catalog';

/**
 * Dark list of every training in the page's language
 * (English by default, French with `?lang=fr`),
 * one entry per workshop, grouped by format, with sticky tabs to jump to each format.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-training-list-page',
  imports: [
    CtaBand,
    InfoBubble,
    NewsletterBand,
    PageComponent,
    PageHeader,
    RouterLink,
    SectionTabs,
    TrainingTile,
  ],
  template: `
    <mc-page [info]="pageInfo">
      @let labels = this.labels();

      <mc-page-header
        class="wrap"
        [attr.lang]="language()"
        [description]="labels.description"
      >
        {{ labels.heading }}
        <span class="mc-gradient-text">{{ labels.headingHighlight }}</span>
      </mc-page-header>

      <div class="wrap language">
        <a
          class="language-switch"
          queryParamsHandling="merge"
          routerLink="."
          [attr.hreflang]="labels.switchTo.language"
          [attr.lang]="labels.switchTo.language"
          [queryParams]="{ lang: labels.switchTo.queryParam }"
        >
          <span aria-hidden="true">{{ labels.switchTo.emoji }}</span>
          {{ labels.switchTo.label }}
        </a>
      </div>

      <!-- A single format needs no tabs. -->
      @if (sectionTabs().length > 1) {
        <mc-section-tabs
          class="wrap"
          [ariaLabel]="labels.formats"
          [tabs]="sectionTabs()"
        />
      }

      <main class="wrap">
        @for (group of groups(); track group.format) {
          <section class="group" [id]="group.fragment">
            <header class="group-head">
              <div class="title">
                <h2>
                  <span aria-hidden="true">{{ group.emoji }}</span>
                  {{ group.label }}
                </h2>
                <!-- "Cohort" (French: "Hybride") is unfamiliar to many, so it gets a closer look. -->
                @if (group.format === 'cohort') {
                  <mc-info-bubble [title]="labels.cohortInfo.title">
                    @for (
                      paragraph of labels.cohortInfo.paragraphs;
                      track $index
                    ) {
                      <p>{{ paragraph }}</p>
                    }
                  </mc-info-bubble>
                }
              </div>
              <p>{{ group.description }}</p>
            </header>
            <div
              [class.grid]="group.layout === 'card'"
              [class.stack]="group.layout === 'wide'"
            >
              @for (training of group.trainings; track training.id) {
                <mc-training-tile
                  [highlighted]="group.highlighted"
                  [layout]="group.layout"
                  [training]="training"
                />
              }
            </div>
          </section>
        }
      </main>

      <div class="wrap cta" [attr.lang]="language()">
        <mc-cta-band
          appearance="dashed"
          [heading]="labels.cta.heading"
          [linkLabel]="labels.cta.linkLabel"
          [link]="{ href: externalLinks.contactFormUrl }"
        >
          <p>{{ labels.cta.text }}</p>
        </mc-cta-band>

        <mc-newsletter-band
          class="newsletter"
          source="trainings"
          [description]="labels.newsletter.description"
          [heading]="labels.newsletter.heading"
        />
      </div>
    </mc-page>
  `,
  styles: `
    .wrap {
      display: block;
      width: min(1180px, 100% - 32px);
      margin-inline: auto;
    }

    .language {
      position: relative;
      z-index: 1;
      padding: 4px 0 16px;
    }

    .language-switch {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      border: 1px solid var(--mc-dark-line);
      border-radius: 999px;
      background: var(--mc-dark-surface);
      color: var(--mc-dark-muted);
      font-size: 14px;
      font-weight: 500;
      text-decoration: none;
      transition:
        border-color 0.2s,
        color 0.2s;
    }

    .language-switch:hover {
      border-color: var(--mc-dark-line-strong);
      color: var(--mc-dark-text);
    }

    .language-switch:focus-visible {
      outline: 2px solid var(--mc-accent);
      outline-offset: 2px;
    }

    @media (max-width: 720px) {
      .language {
        text-align: center;
      }

      mc-section-tabs {
        --mc-section-tabs-margin-inline: auto;
      }
    }

    main {
      position: relative;
      z-index: 1;
      padding-bottom: 40px;
    }

    .group {
      padding-top: 48px;
      /* Leaves room for the floating nav and the sticky section tabs. */
      scroll-margin-top: 150px;
    }

    .group-head {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 6px 16px;
      margin-bottom: 20px;
      padding-bottom: 18px;
      border-bottom: 1px solid var(--mc-dark-line);

      .title {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }

      h2 {
        margin: 0;
        font-size: 26px;
        font-weight: 600;
        letter-spacing: -0.03em;
      }

      h2 span {
        margin-right: 8px;
      }

      > p {
        max-width: 70ch;
        margin: 0;
        color: var(--mc-dark-muted);
        font-size: 15px;
      }
    }

    .stack {
      display: grid;
      gap: 14px;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }

    @media (max-width: 1000px) {
      .grid {
        grid-template-columns: repeat(2, 1fr);
      }
    }

    @media (max-width: 640px) {
      .grid {
        grid-template-columns: 1fr;
      }
    }

    .cta {
      padding: 16px 0 120px;
    }

    .newsletter {
      margin-top: 24px;
    }
  `,
})
export class TrainingListPage {
  /** Bound to the `lang` query param: `fr` for French, anything else is English. */
  readonly lang = input<string>();

  protected readonly externalLinks = externalLinks;
  protected readonly pageInfo = createBasicPageInfo({
    title: 'Training',
    description:
      'Hands-on training for code you can trust: cohorts, live workshops and video courses.',
    path: trainingRouterHelper.listUrl(),
  });

  protected readonly language = computed<TrainingLanguage>(() =>
    this.lang() === 'fr' ? 'fr' : 'en',
  );
  protected readonly labels = computed(() => PAGE_LABELS[this.language()]);

  private readonly _offers = toTrainingOffers({
    cohorts: [FROM_DRIFT_TO_TRUST_FOR_ANGULAR],
    workshops: inject(WorkshopRepository).getWorkshops(),
    videoCourses: [PRAGMATIC_ANGULAR_TESTING_VIDEO_COURSE],
    today: inject(TODAY)(),
  });

  /**
   * One group per format, in the copy of the page's language.
   * Formats with no training in that language are hidden,
   * except the cohort, which falls back to its own language.
   */
  protected readonly groups = computed(() => {
    const language = this.language();
    return GROUP_FORMATS.map((format) => ({
      format,
      fragment: GROUP_FRAGMENTS[format],
      emoji: TRAINING_FORMAT_EMOJIS[format],
      ...GROUP_LAYOUTS[format],
      label: GROUP_LABELS[language][format],
      description: TRAINING_FORMAT_DESCRIPTIONS[language][format],
      trainings: this._offers
        .filter((offer) => offer.format === format)
        .map(
          (offer) =>
            pickVersion({ offer, language }) ??
            (GROUP_LAYOUTS[format].allLanguages
              ? pickVersion({ offer, language: null })
              : null),
        )
        .filter((training): training is TrainingTileData => training != null),
    })).filter((group) => group.trainings.length > 0);
  });

  protected readonly sectionTabs = computed(() =>
    this.groups().map(
      ({ fragment, label }): SectionTab => ({ fragment, label }),
    ),
  );
}

const GROUP_FORMATS: TrainingFormat[] = ['cohort', 'workshop', 'video-course'];

const GROUP_LAYOUTS: Record<
  TrainingFormat,
  {
    layout: 'card' | 'wide';
    highlighted: boolean;
    /* Shown whatever the page's language, even when not offered in it. */
    allLanguages: boolean;
  }
> = {
  cohort: { layout: 'wide', highlighted: true, allLanguages: true },
  workshop: { layout: 'card', highlighted: false, allLanguages: false },
  'video-course': { layout: 'wide', highlighted: false, allLanguages: false },
};

/* The sections' ids, for the section tabs. */
const GROUP_FRAGMENTS: Record<TrainingFormat, string> = {
  cohort: 'cohort',
  workshop: 'workshops',
  'video-course': 'video-course',
};

const GROUP_LABELS: Record<TrainingLanguage, Record<TrainingFormat, string>> = {
  en: {
    cohort: 'Cohort',
    workshop: 'Workshops',
    'video-course': 'Video course',
  },
  fr: {
    cohort: 'Hybride',
    workshop: 'Formations',
    'video-course': 'Cours vidéo',
  },
};

const PAGE_LABELS_EN = {
  heading: 'Hands-on training,',
  headingHighlight: 'for code you can trust.',
  description:
    'Learn in a group over a few weeks, in a live workshop, or at your own pace.',
  switchTo: {
    language: 'fr' as TrainingLanguage,
    /* English is the default, so it needs no query param. */
    queryParam: 'fr' as string | null,
    emoji: '🇫🇷',
    label: 'Voir les formations en français',
  },
  cta: {
    heading: 'Need it in-house or tailored to your team?',
    linkLabel: 'Contact me',
    text: 'Every workshop can run privately.',
  },
  newsletter: {
    heading: 'More workshops are on the stove.',
    description: 'New workshops and session dates. No spam, just the sauce.',
  },
  formats: 'Formats',
  cohortInfo: {
    title: "What's a cohort?",
    paragraphs: [
      'A group of developers who start on the same day and go through the program together, over a few weeks.',
      'Every week: a live session, video lessons with assignments to do at your own pace, and a private community for your questions.',
      "Unlike a workshop, it's spread out, so you have time to apply what you learn between sessions.",
    ],
  },
};

const PAGE_LABELS: Record<TrainingLanguage, typeof PAGE_LABELS_EN> = {
  en: PAGE_LABELS_EN,
  fr: {
    heading: 'Des formations pratiques,',
    headingHighlight: 'pour du code digne de confiance.',
    description:
      'Apprenez en groupe sur quelques semaines, en formation live, ou à votre rythme.',
    switchTo: {
      language: 'en',
      queryParam: null,
      emoji: '🇬🇧',
      label: 'See trainings in English',
    },
    cta: {
      heading: 'Besoin d’une formation en interne ou sur mesure ?',
      linkLabel: 'Contactez-moi',
      text: 'Chaque formation peut être organisée en privé.',
    },
    newsletter: {
      heading: 'D’autres formations mijotent.',
      description:
        'Nouvelles formations et dates de sessions. Pas de spam, juste la sauce.',
    },
    formats: 'Formats',
    cohortInfo: {
      title: "Qu'est-ce que le format hybride ?",
      paragraphs: [
        'Un programme sur quelques semaines qui mêle sessions live en groupe et apprentissage à votre rythme : vous démarrez le même jour que les autres participants et avancez ensemble.',
        'Chaque semaine : une session live, des leçons vidéo avec des exercices à faire à votre rythme, et une communauté privée pour vos questions.',
        "Contrairement à une formation de quelques jours, c'est étalé dans le temps : vous avez le temps de mettre en pratique entre les sessions.",
      ],
    },
  },
};
