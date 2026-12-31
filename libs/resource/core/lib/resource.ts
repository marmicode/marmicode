import { ResourceTopic } from './resource-topic';
import { ResourceType } from './resource-type';

/**
 * A blog post, talk, video, song or show, as listed in the library.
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
  /**
   * English when missing.
   */
  language?: 'fr';
  topics: ResourceTopic[];
}
