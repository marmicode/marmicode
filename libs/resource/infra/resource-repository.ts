import { inject, Injectable } from '@angular/core';
import { ContentEntry, ContentRepository } from '@marmicode/content/infra';
import {
  Resource,
  RESOURCE_TOPICS,
  ResourceTopic,
  ResourceType,
} from '@marmicode/resource/core';
import { Observable, of } from 'rxjs';

/**
 * Lists the content as resources: metadata only, never the texts.
 */
@Injectable({ providedIn: 'root' })
export class ResourceRepository {
  private _contentRepository = inject(ContentRepository);

  /**
   * Newest first.
   */
  getResources(): Observable<Resource[]> {
    return of(
      this._contentRepository
        .getEntries()
        .map(toResource)
        .sort((a, b) => b.releasedAt.getTime() - a.releasedAt.getTime()),
    );
  }
}

const RESOURCE_TYPES: Record<ContentEntry['type'], ResourceType> = {
  'blog-post': ResourceType.BlogPost,
  talk: ResourceType.Talk,
  'external-video': ResourceType.ExternalVideo,
  music: ResourceType.Music,
  show: ResourceType.Show,
};

const TOPICS = new Set<string>(RESOURCE_TOPICS.map(({ value }) => value));

function toResource(entry: ContentEntry): Resource {
  return {
    slug: entry.slug,
    type: RESOURCE_TYPES[entry.type],
    title: entry.title,
    summary: entry.summary,
    releasedAt: entry.releasedAt,
    duration: entry.duration,
    pictureUri: entry.pictureUri,
    url: entry.url,
    language: entry.language,
    /* Unknown topics have no filter, so they are left out. */
    topics: entry.topics.filter((topic): topic is ResourceTopic =>
      TOPICS.has(topic),
    ),
  };
}
