import { ResourceTopic, ResourceType } from '@marmicode/resource/core';

/**
 * A resource as `tools/generate-resources.ts` writes it in `generated/resources.ts`.
 */
export interface GeneratedResource {
  slug: string;
  type: `${ResourceType}`;
  title: string;
  summary?: string;
  /**
   * ISO 8601, e.g. `2024-11-18T00:00+01:00`.
   */
  releasedAt: string;
  duration: number;
  pictureUri: string;
  shareImageUri?: string;
  url?: string;
  topics: ResourceTopic[];
  /**
   * Lazily imports the markdown body, for resources that have one.
   */
  loadText?: () => Promise<string>;
}
