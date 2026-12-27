/**
 * Whether a nav entry represents the page at this address.
 *
 * For the mobile menu, which renders after mount. The header nav hydrates, so
 * it reads the route tree instead.
 */
export function isActiveRoute(pathname: string | null, path: string): boolean {
  if (!pathname) return false;
  // GitHub Pages also serves each page's file by name: `/index.html` is the
  // homepage, and `/about/index.html` is About.
  const current = pathname.replace(/\/index\.html$/, '/');
  if (path === '/') return current === '/';

  const route = path.replace(/\/+$/, '');
  return current === route || current.startsWith(`${route}/`);
}
