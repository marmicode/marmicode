export enum ResourceType {
  BlogPost = 'blog-post',
  Documentation = 'documentation',
  ExternalBlogPost = 'external-blog-post',
  ExternalVideo = 'external-video',
  Show = 'show',
  Snack = 'snack',
  Talk = 'talk',
  Workshop = 'workshop',
}

/**
 * `show` covers podcasts, livestreams and roundtables.
 */
export type ResourceKind = 'article' | 'talk' | 'video' | 'show';

/**
 * Types without a kind of their own read as articles.
 */
export function getResourceKind(type: ResourceType): ResourceKind {
  return KINDS[type] ?? 'article';
}

const KINDS: Partial<Record<ResourceType, ResourceKind>> = {
  [ResourceType.ExternalVideo]: 'video',
  [ResourceType.Show]: 'show',
  [ResourceType.Talk]: 'talk',
};
