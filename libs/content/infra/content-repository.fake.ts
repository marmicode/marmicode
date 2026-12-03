import { Injectable } from '@angular/core';
import { Public } from '@marmicode/shared/utils';
import { Observable, of } from 'rxjs';
import { Article, ContentEntry } from './content-entry';
import { ContentRepository } from './content-repository';

/**
 * In-memory `ContentRepository`: entries come back in the order they were configured,
 * and the ones with a `text` are articles.
 */
@Injectable()
export class ContentRepositoryFake implements Public<ContentRepository> {
  private _entries: Array<ContentEntry & { text?: string }> = [];

  configure({ entries }: { entries: Array<ContentEntry & { text?: string }> }) {
    this._entries = entries;
  }

  getEntries(): ContentEntry[] {
    return this._entries;
  }

  getArticle(slug: string): Observable<Article | undefined> {
    const entry = this._entries.find((e) => e.slug === slug);
    return of(entry?.text != null ? { ...entry, text: entry.text } : undefined);
  }
}

export function provideContentRepositoryFake() {
  return [
    ContentRepositoryFake,
    { provide: ContentRepository, useExisting: ContentRepositoryFake },
  ];
}
