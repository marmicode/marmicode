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
   * Where an external resource lives.
   */
  url?: string;
  topics: ResourceTopic[];
}
