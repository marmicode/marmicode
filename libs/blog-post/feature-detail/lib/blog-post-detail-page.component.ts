import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { Analytics, logEvent } from '@angular/fire/analytics';
import { ActivatedRoute } from '@angular/router';
import { BlogPost, BlogPostArticle } from '@marmicode/blog-post/ui';
import { getResourceViewTransitionName } from '@marmicode/resource/core';
import { ResourceRepository } from '@marmicode/resource/infra';
import { ResourceRow, toResourceRowData } from '@marmicode/resource/ui';
import {
  blogPostDetailRouterHelper,
  resourceSearchRouterHelper,
} from '@marmicode/shared/router-helpers';
import {
  ErrorComponent,
  Link,
  NewsletterBand,
  PageComponent,
  SuspenseComponent,
} from '@marmicode/shared/ui';
import { TransferStateHelper } from '@marmicode/shared/utils';
import { map, switchMap } from 'rxjs/operators';
import { blogPostToPageInfo } from './blog-post-to-page-info';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-blog-post-detail-page',
  template: `
    <mc-page [info]="pageInfo()">
      @if (blogPost(); as blogPost) {
        <mc-blog-post-article
          [backLink]="libraryLink"
          [blogPost]="blogPost"
          [coverViewTransitionName]="coverViewTransitionName()"
          (linkCopied)="trackLinkCopy()"
        />
      } @else {
        <mc-error>Oups! Something went wrong.</mc-error>
      }

      <div class="wrap end">
        <!-- Right after the article: readers who just finished it are the likeliest to subscribe. -->
        <mc-newsletter-band
          class="newsletter"
          description="New articles, videos and workshop dates. No spam, just the sauce."
          heading="Fresh recipes in your inbox."
          source="blog"
        />

        <mc-suspense [data$]="latestResources$">
          <ng-template #data let-resources>
            @if (resources.length > 0) {
              <section class="more" aria-labelledby="keep-cooking">
                <span class="mc-eyebrow">// keep cooking</span>
                <h2 id="keep-cooking">More from the library</h2>
                <div class="rows">
                  @for (resource of resources; track resource.title) {
                    <mc-resource-row [resource]="resource" />
                  }
                </div>
              </section>
            }
          </ng-template>
          <!-- "Keep cooking" is a bonus: nothing while it loads or if it fails. -->
          <ng-template #suspense />
          <ng-template #error />
        </mc-suspense>
      </div>
    </mc-page>
  `,
  styles: `
    .wrap {
      display: block;
      width: min(1180px, 100% - 32px);
      margin-inline: auto;
    }

    .end {
      position: relative;
      z-index: 1;
      padding-bottom: 120px;
    }

    .more {
      margin-top: 88px;

      h2 {
        margin: 10px 0 24px;
        font-size: clamp(28px, 3.6vw, 40px);
        font-weight: 700;
        letter-spacing: -0.035em;
        line-height: 1.1;
      }
    }

    .rows {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .newsletter {
      margin-top: 72px;
    }
  `,
  imports: [
    BlogPostArticle,
    ErrorComponent,
    NewsletterBand,
    PageComponent,
    ResourceRow,
    SuspenseComponent,
  ],
})
export class BlogPostDetailPageComponent {
  /* Optional: not provided in tests. */
  private _analytics = inject(Analytics, { optional: true });
  private _resourceRepository = inject(ResourceRepository);
  private _route = inject(ActivatedRoute);
  private _transferStateHelper = inject(TransferStateHelper);

  protected readonly libraryLink: Link = {
    route: resourceSearchRouterHelper.library(),
  };

  private _blogPostSlug$ = this._route.paramMap.pipe(
    map(
      (params) => params.get(blogPostDetailRouterHelper.BLOG_POST_SLUG_PARAM)!,
    ),
  );

  /** Resolved by the route, `undefined` when no article has this slug. */
  readonly blogPost = input<BlogPost>();

  protected readonly coverViewTransitionName = computed(() => {
    const blogPost = this.blogPost();
    return blogPost ? getResourceViewTransitionName(blogPost) : undefined;
  });

  /** The 3 newest other resources. */
  latestResources$ = this._blogPostSlug$.pipe(
    switchMap((blogPostSlug) =>
      this._resourceRepository.getResources().pipe(
        map((resources) =>
          resources
            .filter((resource) => resource.slug !== blogPostSlug)
            .slice(0, 3)
            .map(toResourceRowData),
        ),
        this._transferStateHelper.transfer(
          `blog-post-latest-resources-${blogPostSlug}`,
        ),
      ),
    ),
  );

  /* Derived from the post only, so the path (canonical & og:url) and the metadata
   * always describe the same post, even while the next one is loading. */
  protected readonly pageInfo = computed(() => {
    const blogPost = this.blogPost();
    return blogPost ? blogPostToPageInfo(blogPost) : undefined;
  });

  /** GA4's recommended `share` event, so we can tell whether anyone copies links. */
  protected trackLinkCopy() {
    if (this._analytics == null) {
      return;
    }
    logEvent(this._analytics, 'share', {
      method: 'copy_link',
      content_type: 'article',
      item_id: this._route.snapshot.paramMap.get(
        blogPostDetailRouterHelper.BLOG_POST_SLUG_PARAM,
      )!,
    });
  }
}
