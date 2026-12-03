import { Injectable } from '@angular/core';
import { Article, Resource } from '@marmicode/resource/core';
import { Public } from '@marmicode/shared/utils';
import { Observable, of } from 'rxjs';
import { ResourceRepository } from './resource-repository';

/**
 * In-memory `ResourceRepository`: resources come back in the order they were configured,
 * and the ones with a `text` are articles.
 */
@Injectable()
export class ResourceRepositoryFake implements Public<ResourceRepository> {
  private _resources: Array<Resource & { text?: string }> = [];

  configure({ resources }: { resources: Array<Resource & { text?: string }> }) {
    this._resources = resources;
  }

  getResources(): Observable<Resource[]> {
    return of(this._resources);
  }

  getArticle(slug: string): Observable<Article | undefined> {
    const resource = this._resources.find((r) => r.slug === slug);
    return of(
      resource?.text != null ? { ...resource, text: resource.text } : undefined,
    );
  }
}

export function provideResourceRepositoryFake() {
  return [
    ResourceRepositoryFake,
    { provide: ResourceRepository, useExisting: ResourceRepositoryFake },
  ];
}
