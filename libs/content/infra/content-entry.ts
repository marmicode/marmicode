/**
 * `blog-post` entries live in `articles/`, `talk` ones in `talks/`,
 * `external-video` ones in `videos/`, `music` ones in `music/`, and `show` ones
 * (podcasts, livestreams and roundtables) in `shows/`.
 */
export type ContentType =
  | 'blog-post'
  | 'talk'
  | 'external-video'
  | 'music'
  | 'show';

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
   * Where an external resource (talk, video, song or show) lives.
   */
  url?: string;
  /**
   * English when missing.
   */
  language?: 'fr';
  topics: string[];
}

/**
 * An entry of `articles/`, with its markdown text.
 */
export interface Article extends ContentEntry {
  text: string;
}
