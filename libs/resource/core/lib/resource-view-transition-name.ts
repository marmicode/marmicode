/**
 * Shared by the library thumbnail and the page that shows the resource,
 * so the thumbnail morphs into the page's cover.
 */
export function getResourceViewTransitionName({ slug }: { slug: string }) {
  return `resource-${slug}`;
}
