/**
 * Query params of the library, `null` to remove one.
 */
export interface LibraryQueryParams {
  type?: string | null;
  topic?: string | null;
  language?: string | null;
  /* Search. */
  q?: string | null;
}

export const resourceSearchRouterHelper = {
  LIBRARY_PATH: 'library',
  /* The library used to live under `/learn/:skillSlug`: it redirects to the library now. */
  LEGACY_LEARN_PATH: 'learn',
  /* The filters and the resources below them, past the page's header. */
  RESOURCES_FRAGMENT: 'resources',
  library() {
    return ['/', this.LIBRARY_PATH];
  },
  libraryQueryParams(params: LibraryQueryParams) {
    return params;
  },
  libraryUrl() {
    return `/${this.LIBRARY_PATH}`;
  },
};
