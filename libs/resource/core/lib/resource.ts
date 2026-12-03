import { ResourceTopic } from './resource-topic';
import { ResourceType } from './resource-type';

/**
 * A blog post or an external video, as listed in the library.
 */
export interface Resource {
  slug: string;
  type: ResourceType;
  title: string;
  summary?: string;
  releasedAt: Date;
  /**
   * Minutes.
   */
  duration: number;
  pictureUri: string;
  /**
   * 1200×630 JPG, when the picture could be converted.
   */
  shareImageUri?: string;
  /**
   * Where an external resource lives.
   */
  url?: string;
  topics: ResourceTopic[];
}

/**
 * A resource with its markdown body.
 */
export interface Article extends Resource {
  text: string;
}
