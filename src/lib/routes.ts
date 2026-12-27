/**
 * Whether a nav entry is the section of the page on screen, given the root
 * layout's selected segment: `null` on the homepage, `writing` on a post.
 *
 * Shared so the desktop nav and the mobile menu cannot drift. The segment
 * comes from the route tree, which the exported markup and the browser agree
 * on wherever a page is served. The address is no guide: `/index.html` is the
 * homepage, and the one exported 404 page answers at any address, where a
 * link the address marks but the markup does not stays unmarked after the
 * visitor follows it.
 */
export function isActiveRoute(segment: string | null, path: string): boolean {
  return path === (segment === null ? '/' : `/${segment}`);
}
