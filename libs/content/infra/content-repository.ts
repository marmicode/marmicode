import { Injectable } from '@angular/core';
import { defer, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Article, ContentEntry } from './content-entry';
import { ARTICLE_TEXT_LOADERS, CONTENT_ENTRIES } from './generated/content';

/**
 * The content of `articles/`, `talks/`, `videos/`, `music/` and `shows/`, through the modules
 * that `tools/generate-content.ts` generates.
 */
@Injectable({ providedIn: 'root' })
export class ContentRepository {
  /**
   * Metadata only: texts are loaded lazily by `getArticle`.
   */
  getEntries(): ContentEntry[] {
    return CONTENT_ENTRIES;
  }

  /**
   * Emits `undefined` when no article has this slug.
   */
  getArticle(slug: string): Observable<Article | undefined> {
    const entry = CONTENT_ENTRIES.find((e) => e.slug === slug);
    const loadText = ARTICLE_TEXT_LOADERS[slug];
    if (entry == null || loadText == null) {
      return of(undefined);
    }

    return defer(loadText).pipe(map((text) => ({ ...entry, text })));
  }
}
