import { describe, expect, it } from 'vitest';

import { isActiveRoute } from '../routes';

describe('isActiveRoute', () => {
  it('matches the section whose segment is selected', () => {
    expect(isActiveRoute('writing', '/writing')).toBe(true);
    expect(isActiveRoute('writing', '/about')).toBe(false);
  });

  it('marks the homepage only when no segment is selected', () => {
    expect(isActiveRoute(null, '/')).toBe(true);
    expect(isActiveRoute('about', '/')).toBe(false);
    expect(isActiveRoute(null, '/about')).toBe(false);
  });

  // The 404 page has a segment of its own, whatever address it answers at.
  it('matches no entry on the not-found page', () => {
    expect(isActiveRoute('/_not-found', '/')).toBe(false);
    expect(isActiveRoute('/_not-found', '/writing')).toBe(false);
  });
});
