import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
} from '@angular/core';
import { Meta, MetaDefinition, Title } from '@angular/platform-browser';
import { PlatformInfo } from '@marmicode/shared/infra';
import defaultShareImageUri from './default-share-image.og.jpg';
import { HtmlAdapter } from './html-adapter';

export interface BasicPageInfo {
  description?: string;
  alternates?: Array<{ path: string; language: string }>;
  /**
   * The path of the page.
   * Used to set the canonical link tag.
   */
  path?: string;
  language?: string;
  /**
   * The page's picture.
   * Used as `og:image` when `shareImageUri` is not set,
   * but it might be in a format that some apps can't preview (e.g. WebP on LinkedIn).
   */
  pictureUri?: string;
  /**
   * A 1200×630 JPG or PNG share card, used as `og:image` and `twitter:image`.
   * Falls back to `pictureUri`, then to the default Marmicode share card.
   *
   * Cf. `nx run marmicode:og-images`.
   */
  shareImageUri?: string;
  title?: string;
}

export function createBasicPageInfo(pageInfo: BasicPageInfo) {
  return pageInfo;
}

export interface ArticlePageInfo extends BasicPageInfo {
  type: 'article';
  author?: {
    name: string;
    twitter?: string;
  };
  publishedAt?: Date;
}

export function createArticlePageInfo(
  meta: Omit<ArticlePageInfo, 'type'>,
): ArticlePageInfo {
  return {
    ...meta,
    type: 'article',
  };
}

export type PageInfo = BasicPageInfo | ArticlePageInfo;

/**
 * Open Graph locales by language.
 */
const LOCALES: Record<string, string> = {
  en: 'en_US',
  fr: 'fr_FR',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'mc-page',
  template: `
    <div class="glow" aria-hidden="true"></div>
    <ng-content />
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      isolation: isolate;
      min-height: 100%;
      background-color: var(--mc-dark-bg);
      color: var(--mc-dark-text);
      font-family: var(--mc-font-sans);
      line-height: 1.55;
      -webkit-font-smoothing: antialiased;
    }

    .glow {
      position: absolute;
      inset: 0 0 auto 0;
      height: 900px;
      overflow: hidden;
      pointer-events: none;
      z-index: -1;
    }

    .glow::before,
    .glow::after {
      content: '';
      position: absolute;
      left: 50%;
      border-radius: 50%;
      filter: blur(90px);
    }

    .glow::before {
      width: 620px;
      height: 620px;
      top: -260px;
      transform: translateX(-80%);
      background: rgba(var(--mc-violet-rgb), 0.38);
    }

    .glow::after {
      width: 520px;
      height: 520px;
      top: -160px;
      transform: translateX(10%);
      background: rgba(var(--mc-accent-rgb), 0.26);
    }
  `,
})
export class PageComponent {
  info = input<PageInfo>();

  private _htmlAdapter = inject(HtmlAdapter);
  private _metaService = inject(Meta);
  private _titleService = inject(Title);
  private _defaultLanguage = 'en';
  private _defaultTitle = 'Marmicode';
  private _defaultShareImageAlt = 'Marmicode: Trust, baked in.';
  private _defaultTwitterCreator = 'yjaaidi';
  private _platformInfo = inject(PlatformInfo);

  constructor() {
    effect((onCleanup) => {
      const info = this.info();
      if (info == null) {
        return;
      }

      /* Sync input with page title. */
      this._titleService.setTitle(this._infoToTitle(info));
      onCleanup(() => this._titleService.setTitle(this._defaultTitle));

      /* Sync html[lang] with page info language. */
      if (info.language) {
        this._htmlAdapter.setHtmlAttribute('lang', info.language);
        onCleanup(() =>
          this._htmlAdapter.setHtmlAttribute('lang', this._defaultLanguage),
        );
      }

      const tags: Array<{ remove: () => void }> = [];

      if (info.path) {
        tags.push(
          this._htmlAdapter.upsertLinkTag({
            rel: 'canonical',
            href: this._pathToUrl(info.path),
          }),
        );
      }

      if (info.alternates) {
        tags.push(
          ...info.alternates.map((alternate) =>
            this._htmlAdapter.upsertLinkTag({
              rel: 'alternate',
              hreflang: alternate.language,
              href: this._pathToUrl(alternate.path),
            }),
          ),
        );

        const englishAlternate = info.alternates.find(
          (alternate) => alternate.language === this._defaultLanguage,
        );
        if (englishAlternate) {
          const href = this._pathToUrl(englishAlternate.path);
          tags.push(
            this._htmlAdapter.upsertLinkTag({
              rel: 'alternate',
              href,
              hreflang: 'x-default',
            }),
          );
        }
      }

      /* Update meta data. */
      const metas = this._infoToMetaTags(info);
      const tagEls = this._metaService.addTags(metas);
      onCleanup(() => {
        tags.forEach((tag) => tag.remove());
        tagEls.forEach((el) => this._metaService.removeTagElement(el));
      });
    });
  }

  private _infoToTitle(info: PageInfo) {
    return info.title ? `${info.title} | Marmicode` : this._defaultTitle;
  }

  private _infoToMetaTags(info: PageInfo): MetaDefinition[] {
    const title = this._infoToTitle(info);
    const image = this._infoToShareImage(info);
    const isArticle = 'type' in info && info.type === 'article';
    const author = isArticle ? info.author : undefined;
    const twitter = author?.twitter;

    const tags: Array<{
      name?: string;
      property?: string;
      content?: string | null;
    }> = [
      { name: 'description', content: info.description },
      { property: 'og:type', content: isArticle ? 'article' : 'website' },
      { property: 'og:title', content: title },
      { property: 'og:description', content: info.description },
      {
        property: 'og:url',
        content: info.path ? this._pathToUrl(info.path) : null,
      },
      {
        property: 'og:locale',
        content: this._languageToLocale(info.language),
      },
      ...(info.alternates ?? [])
        /* Alternates can include the page itself (cf. hreflang). */
        .filter(
          (alternate) =>
            alternate.language !== (info.language ?? this._defaultLanguage),
        )
        .map((alternate) => ({
          property: 'og:locale:alternate',
          content: this._languageToLocale(alternate.language),
        })),
      { property: 'og:image', content: image.url },
      { property: 'og:image:width', content: image.size?.width },
      { property: 'og:image:height', content: image.size?.height },
      { property: 'og:image:alt', content: image.alt },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: info.description },
      { name: 'twitter:image', content: image.url },
      { name: 'twitter:image:alt', content: image.alt },
      {
        name: 'twitter:creator',
        content: `@${twitter ?? this._defaultTwitterCreator}`,
      },
    ];

    if (isArticle) {
      tags.push(
        { name: 'author', content: author?.name },
        {
          property: 'article:published_time',
          content: info.publishedAt?.toISOString(),
        },
        {
          property: 'article:author',
          content: twitter ? `https://twitter.com/${twitter}` : null,
        },
      );
    }

    return tags.filter((tag): tag is MetaDefinition => tag.content != null);
  }

  private _infoToShareImage(info: PageInfo): {
    url: string;
    alt: string;
    size?: { width: string; height: string };
  } {
    /* Share images and the default share card are 1200×630,
     * while we don't know the size of the page's picture. */
    const shareCardSize = { width: '1200', height: '630' };

    if (info.shareImageUri) {
      return {
        url: this._pathToUrl(info.shareImageUri),
        alt: info.title ?? this._defaultShareImageAlt,
        size: shareCardSize,
      };
    }

    if (info.pictureUri) {
      return {
        url: this._pathToUrl(info.pictureUri),
        alt: info.title ?? this._defaultShareImageAlt,
      };
    }

    return {
      url: this._pathToUrl(defaultShareImageUri),
      alt: this._defaultShareImageAlt,
      size: shareCardSize,
    };
  }

  private _languageToLocale(language = this._defaultLanguage) {
    return LOCALES[language] ?? language;
  }

  private _pathToUrl(path: string) {
    return new URL(path, this._platformInfo.getOrigin()).href;
  }
}
