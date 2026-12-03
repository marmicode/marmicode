/**
 * `blog-post` entries live in `articles/`, `external-video` ones in `videos/`.
 */
export type ContentType = 'blog-post' | 'external-video';

/**
 * The frontmatter of `<folder>/<slug>/<slug>.md`, with its pictures published.
 */
export interface ContentEntry {
  slug: string;
  type: ContentType;
  title: string;
  summary?: string;
  releasedAt: Date;
  /**
   * Minutes.
   */
  duration: number;
  pictureUri: string;
  /**
   * 1200×630 JPG (`<slug>.og.jpg`), when there is one.
   */
  shareImageUri?: string;
  /**
   * Where an external video lives.
   */
  url?: string;
  topics: string[];
}

/**
 * An entry of `articles/`, with its markdown text.
 */
export interface Article extends ContentEntry {
  text: string;
}
