import { Injectable } from '@angular/core';
import { Article, Resource, ResourceType } from '@marmicode/resource/core';
import { defer, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { GeneratedResource } from './generated-resource';
import { GENERATED_RESOURCES } from './generated/resources';

/**
 * Resources from `resources/<slug>/<slug>.md`, through the modules
 * that `tools/generate-resources.ts` generates.
 */
@Injectable({ providedIn: 'root' })
export class ResourceRepository {
  private _generatedResources = [...GENERATED_RESOURCES].sort(
    (a, b) => Date.parse(b.releasedAt) - Date.parse(a.releasedAt),
  );
  private _resources = this._generatedResources.map(toResource);

  /**
   * Newest first.
   */
  getResources(): Observable<Resource[]> {
    return of(this._resources);
  }

  /**
   * Emits `undefined` when no resource with this slug has a body.
   */
  getArticle(slug: string): Observable<Article | undefined> {
    const generatedResource = this._generatedResources.find(
      (resource) => resource.slug === slug,
    );
    if (generatedResource?.loadText == null) {
      return of(undefined);
    }

    const resource = toResource(generatedResource);
    return defer(generatedResource.loadText).pipe(
      map((text) => ({ ...resource, text })),
    );
  }
}

function toResource(resource: GeneratedResource): Resource {
  return {
    slug: resource.slug,
    type: resource.type as ResourceType,
    title: resource.title,
    summary: resource.summary,
    releasedAt: new Date(resource.releasedAt),
    duration: resource.duration,
    pictureUri: resource.pictureUri,
    shareImageUri: resource.shareImageUri,
    url: resource.url,
    topics: resource.topics,
  };
}
