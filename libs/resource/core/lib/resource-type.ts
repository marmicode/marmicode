export enum ResourceType {
  BlogPost = 'blog-post',
  Documentation = 'documentation',
  ExternalBlogPost = 'external-blog-post',
  ExternalVideo = 'external-video',
  Music = 'music',
  Show = 'show',
  Snack = 'snack',
  Talk = 'talk',
  Workshop = 'workshop',
}

/**
 * `show` covers podcasts, livestreams and roundtables.
 */
export type ResourceKind = 'article' | 'talk' | 'video' | 'music' | 'show';

/**
 * Types without a kind of their own read as articles.
 */
export function getResourceKind(type: ResourceType): ResourceKind {
  return KINDS[type] ?? 'article';
}

const KINDS: Partial<Record<ResourceType, ResourceKind>> = {
  [ResourceType.ExternalVideo]: 'video',
  [ResourceType.Music]: 'music',
  [ResourceType.Show]: 'show',
  [ResourceType.Talk]: 'talk',
};
