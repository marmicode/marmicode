/**
 * The bundler gives relative URIs (e.g. `./media/picture.webp`),
 * which would resolve against the page's path.
 */
export function toResourceUri(uri: string): string {
  return uri.replace(/^\.\//, '/');
}
