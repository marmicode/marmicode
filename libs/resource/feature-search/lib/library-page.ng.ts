import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  rxResource,
  takeUntilDestroyed,
  toObservable,
} from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import {
  isResourceTopic,
  ResourceKind,
  ResourceLanguage,
  ResourceTopic,
} from '@marmicode/resource/core';
import { ResourceRepository } from '@marmicode/resource/infra';
import { ResourceRow, toResourceRowData } from '@marmicode/resource/ui';
import {
  Button,
  createBasicPageInfo,
  NewsletterBand,
  PageComponent,
  PageHeader,
  SegmentedControl,
  SegmentedControlOption,
} from '@marmicode/shared/ui';
import {
  externalLinks,
  LibraryQueryParams,
  resourceSearchRouterHelper,
} from '@marmicode/shared/router-helpers';
import { TransferStateHelper } from '@marmicode/shared/utils';
import { debounceTime, filter, merge, Subject, switchMap, take } from 'rxjs';
import { FreeResourceBanner } from './free-resource-banner.ng';
import { TopicFilter } from './topic-filter.ng';

/**
 * Dark library: every resource, one per row,
 * filtered by kind, topic, language and search.
 * The filters live in the URL, so that a filtered library can be shared
 * and the tags of each row can link to it.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-library-page',
  imports: [
    Button,
    FreeResourceBanner,
    NewsletterBand,
    PageComponent,
    PageHeader,
    ResourceRow,
    SegmentedControl,
    TopicFilter,
  ],
  template: `
    <mc-page [info]="pageInfo">
      <mc-page-header
        class="wrap"
        description="Articles, talks, videos, podcasts, the cookbook and agent skills. Search by what you want to learn, or just browse what's fresh."
      >
        Recipes, talks &amp; tips,
        <span class="mc-gradient-text">on&nbsp;the&nbsp;house.</span>
      </mc-page-header>

      <div class="wrap free-resources">
        <mc-free-resource-banner
          emoji="📖"
          heading="The Cookbook"
          description="The sauce (the why), the ingredients (the tools) and the recipes (the how) for testing, Angular and Nx."
          cta="Open the cookbook"
          [href]="externalLinks.cookbookUrl"
        />
        <mc-free-resource-banner
          emoji="🧑‍🍳"
          heading="Agent Skills"
          description="Charted Coding and Angular testing skills for your coding agent."
          cta="Get the skills"
          [href]="externalLinks.skillsUrl"
        />
      </div>

      <div class="wrap tools" [id]="resourcesFragment">
        <h2>
          <span role="status">{{ heading() }}</span>
        </h2>
        <label class="search">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            aria-label="Search the library"
            placeholder="Search the library"
            type="search"
            [value]="query()"
            (change)="commitQuery()"
            (input)="setQuery($any($event.target).value)"
          />
        </label>
        <mc-segmented-control
          ariaLabel="Filter by type"
          [options]="kindOptions"
          [value]="kindFilter()"
          (valueChange)="setFilters({ type: $event })"
        />
      </div>

      <div class="wrap topics">
        <mc-topic-filter
          [value]="topicFilter()"
          (valueChange)="setFilters({ topic: $event })"
        />
        <mc-segmented-control
          ariaLabel="Filter by language"
          [options]="languageOptions"
          [value]="languageFilter()"
          (valueChange)="setFilters({ language: $event })"
        />
      </div>

      <main class="wrap">
        <div class="rows">
          @for (row of rows(); track row.id) {
            <mc-resource-row [resource]="row.data" />
          } @empty {
            @if (!isLoading()) {
              <div class="empty">
                <p>That one hasn't been cooked yet.</p>
                <button mcButton="ghost" type="button" (click)="resetFilters()">
                  Show everything
                </button>
              </div>
            }
          }
        </div>

        <mc-newsletter-band
          class="newsletter"
          description="New articles, videos and workshop dates. No spam, just the sauce."
          heading="Fresh recipes in your inbox."
          source="library"
        />
      </main>
    </mc-page>
  `,
  styles: `
    .wrap {
      display: block;
      width: min(1180px, 100% - 32px);
      margin-inline: auto;
    }

    .free-resources {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr));
      gap: 14px;
      margin-top: 8px;
    }

    .tools {
      position: relative;
      z-index: 1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      margin-top: 64px;

      h2 {
        margin: 0 auto 0 0;
        font-size: 28px;
        font-weight: 600;
        letter-spacing: -0.03em;
      }
    }

    .search {
      position: relative;
      flex: 0 1 320px;

      svg {
        position: absolute;
        top: 50%;
        left: 13px;
        width: 18px;
        height: 18px;
        transform: translateY(-50%);
        fill: none;
        stroke: var(--mc-dark-muted);
        stroke-width: 1.8;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      input {
        box-sizing: border-box;
        width: 100%;
        padding: 10px 14px 10px 40px;
        border: 1px solid var(--mc-dark-line);
        border-radius: 12px;
        outline: none;
        background: var(--mc-dark-surface);
        color: var(--mc-dark-text);
        font: inherit;
        font-size: 15px;
        transition: border-color 0.2s;
      }

      input::placeholder {
        color: var(--mc-dark-muted);
      }

      input:focus {
        border-color: rgba(var(--mc-accent-rgb), 0.6);
      }
    }

    @media (max-width: 720px) {
      .tools h2 {
        width: 100%;
      }

      .search {
        flex: 1 1 100%;
      }
    }

    .topics {
      position: relative;
      z-index: 1;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 16px;
      margin-bottom: 24px;
    }

    main {
      position: relative;
      z-index: 1;
      padding-bottom: 120px;
    }

    .rows {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .newsletter {
      margin-top: 72px;
    }

    .empty {
      padding: 56px 0;
      color: var(--mc-dark-muted);
      text-align: center;
    }
  `,
})
export class LibraryPage {
  /* Bound to the query params: unknown values are ignored. */
  readonly type = input<string>();
  readonly topic = input<string>();
  readonly language = input<string>();
  readonly q = input<string>();

  protected readonly externalLinks = externalLinks;
  protected readonly pageInfo = createBasicPageInfo({
    title: 'Library',
    description: 'JavaScript, Angular & Testing Resources',
    path: resourceSearchRouterHelper.libraryUrl(),
  });

  protected readonly kindOptions: SegmentedControlOption<ResourceKind | null>[] =
    [
      { value: null, label: 'All' },
      { value: 'article', label: 'Articles' },
      { value: 'talk', label: 'Talks' },
      { value: 'video', label: 'Videos' },
      { value: 'music', label: 'Music' },
      { value: 'show', label: 'Podcasts & shows' },
    ];
  protected readonly kindFilter = computed(() =>
    findValue(this.kindOptions, this.type()),
  );
  protected readonly topicFilter = computed<ResourceTopic | null>(() => {
    const topic = this.topic();
    return isResourceTopic(topic) ? topic : null;
  });
  protected readonly languageOptions: SegmentedControlOption<ResourceLanguage | null>[] =
    [
      { value: null, label: 'All languages' },
      { value: 'en', label: 'English', emoji: '🇬🇧' },
      { value: 'fr', label: 'French', emoji: '🇫🇷' },
    ];
  protected readonly languageFilter = computed(() =>
    findValue(this.languageOptions, this.language()),
  );
  /**
   * What was typed but isn't in the URL yet. It wins over the URL,
   * otherwise a navigation ending while typing would drop the last characters.
   */
  private readonly _typedQuery = signal<string | null>(null);
  protected readonly query = computed(() => {
    const query = this._typedQuery() ?? this.q();
    /* A repeated query param is an array. */
    return typeof query === 'string' ? query : '';
  });

  protected readonly resourcesFragment =
    resourceSearchRouterHelper.RESOURCES_FRAGMENT;

  private readonly _resourceRepository = inject(ResourceRepository);
  private readonly _router = inject(Router);
  private readonly _transferStateHelper = inject(TransferStateHelper);

  private readonly _queryTyped$ = new Subject<void>();
  private readonly _queryCommitted$ = new Subject<void>();
  private readonly _isIdle$ = toObservable(
    computed(() => this._router.currentNavigation() == null),
  );

  private readonly _resources = rxResource({
    stream: () =>
      this._resourceRepository
        .getResources()
        .pipe(this._transferStateHelper.transfer('library')),
  });

  /**
   * Reading `value()` throws when loading failed:
   * fall back to no resources, which shows the empty state.
   */
  private readonly _loadedResources = computed(() =>
    this._resources.hasValue() ? this._resources.value() : [],
  );

  protected readonly isLoading = computed(() => this._resources.isLoading());

  private readonly _isFiltering = computed(
    () =>
      this.kindFilter() != null ||
      this.topicFilter() != null ||
      this.languageFilter() != null ||
      this.query().trim() !== '',
  );

  /** Matching resources, newest first. */
  protected readonly rows = computed(() => {
    const kind = this.kindFilter();
    const topic = this.topicFilter();
    const language = this.languageFilter();
    const query = this.query().trim().toLowerCase();
    return this._loadedResources()
      .filter((resource) => topic == null || resource.topics.includes(topic))
      .filter(
        (resource) =>
          language == null || (resource.language ?? 'en') === language,
      )
      .map((resource) => ({
        id: resource.slug,
        data: toResourceRowData(resource),
      }))
      .filter(({ data }) => kind == null || data.kind === kind)
      .filter(
        ({ data }) =>
          query === '' ||
          [data.title, data.summary, ...data.topics.map(({ label }) => label)]
            .join(' ')
            .toLowerCase()
            .includes(query),
      )
      .sort(
        (a, b) => b.data.releasedAt.getTime() - a.data.releasedAt.getTime(),
      );
  });

  /** "Everything", or the live result count while filtering. */
  protected readonly heading = computed(() => {
    if (!this._isFiltering()) {
      return 'Everything';
    }
    const count = this.rows().length;
    return `${count} ${count === 1 ? 'result' : 'results'}`;
  });

  constructor() {
    merge(
      /* Each navigation is tracked as a page view: wait for a pause in typing. */
      this._queryTyped$.pipe(debounceTime(300)),
      this._queryCommitted$,
    )
      .pipe(
        /* Don't cancel a navigation in progress: wait for its end. */
        switchMap(() => this._isIdle$.pipe(filter(Boolean), take(1))),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (this._typedQuery() != null) {
          this.setFilters({}, { replaceUrl: true });
        }
      });

    /* When the URL changes through a link or the back button, it wins over what was typed. */
    this._router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        if (this._getPendingQueryParams() == null) {
          this._typedQuery.set(null);
        }
      });
  }

  protected setQuery(query: string) {
    this._typedQuery.set(query);
    this._queryTyped$.next();
  }

  /** The search lost the focus: don't wait, as a link might be about to be followed. */
  protected commitQuery() {
    this._queryCommitted$.next();
  }

  /** Updates the given filters in the URL, and keeps the other ones. */
  protected async setFilters(
    filters: Omit<LibraryQueryParams, 'q'>,
    { replaceUrl = false }: { replaceUrl?: boolean } = {},
  ) {
    await this._router.navigate(resourceSearchRouterHelper.library(), {
      queryParams: resourceSearchRouterHelper.libraryQueryParams({
        /* This navigation cancels the pending one, so it has to carry its filters. */
        ...this._getPendingQueryParams(),
        ...filters,
        q: this.query() || null,
      }),
      queryParamsHandling: 'merge',
      replaceUrl,
      /* The filters are already in sight. */
      scroll: 'manual',
    });
    /* Keep what was typed, unless it made it to the URL. */
    const { queryParams } = this._router.parseUrl(this._router.url);
    if (this._typedQuery() === (queryParams['q'] ?? '')) {
      this._typedQuery.set(null);
    }
  }

  /**
   * Query params of the navigation in progress if it comes from `setFilters()`:
   * links and the back button don't set these extras.
   */
  private _getPendingQueryParams() {
    return this._router.currentNavigation()?.extras.queryParams;
  }

  protected resetFilters() {
    this._typedQuery.set('');
    this.setFilters({ type: null, topic: null, language: null });
  }
}

function findValue<T>(options: SegmentedControlOption<T>[], value: unknown) {
  return options.find((option) => option.value === value)?.value ?? null;
}
