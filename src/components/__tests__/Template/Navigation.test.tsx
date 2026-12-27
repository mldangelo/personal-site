import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Navigation from '../../Template/Navigation';

let segment: string | null = null;
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useSelectedLayoutSegment: () => segment,
}));

describe('Navigation', () => {
  // A post belongs to its section, and the 404 page to none, whatever address
  // it was served at.
  it.each([
    ['writing', ['Writing']],
    ['/_not-found', []],
    [null, []],
  ])('marks the section of the %s segment as current', (current, labels) => {
    segment = current;
    render(<Navigation />);

    const primary = screen.getByRole('navigation', { name: 'Primary' });
    expect(
      within(primary)
        .queryAllByRole('link', { current: 'page' })
        .map((link) => link.textContent),
    ).toEqual(labels);
  });
});
