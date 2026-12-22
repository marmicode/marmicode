export const resourceSearchRouterHelper = {
  LIBRARY_PATH: 'library',
  /* The library used to live under `/learn/:skillSlug`: it redirects to the library now. */
  LEGACY_LEARN_PATH: 'learn',
  /* The filters and the resources below them, past the page's header. */
  RESOURCES_FRAGMENT: 'resources',
  library() {
    return ['/', this.LIBRARY_PATH];
  },
  /** Query params of the library, filtered by topic (or not, with `null`). */
  topicQueryParams(topic: string | null) {
    return { topic };
  },
  libraryUrl() {
    return `/${this.LIBRARY_PATH}`;
  },
};
