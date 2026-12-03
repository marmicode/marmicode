export interface BlogPost {
  slug: string;
  author: {
    name: string;
    pictureUri?: string;
    twitter: string;
    /** Bluesky handle, e.g. `younesjd.dev`. */
    bluesky?: string;
    /** LinkedIn profile id, as in `linkedin.com/in/<id>`. */
    linkedin?: string;
  };
  duration: number;
  pictureUri?: string;
  /**
   * 1200×630 JPG share card, when there is one.
   */
  shareImageUri?: string;
  releasedAt: Date;
  summary?: string;
  title: string;
  text: string;
}
export function createBlogPost(blogPost: BlogPost) {
  return { ...blogPost };
}
