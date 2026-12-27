import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Navigation from '../../Template/Navigation';

let segment: string | null = null;
vi.mock('next/navigation', () => ({
  // The address of a dead link under a section, where the 404 page answers.
  usePathname: () => '/writing/gone',
  useSelectedLayoutSegment: () => segment,
}));

describe('Navigation', () => {
  it.each([
    ['writing', ['Writing']],
    ['/_not-found', []],
  ])(
    'marks the current section by the %s segment, not the address',
    (current, labels) => {
      segment = current;
      render(<Navigation />);

      const primary = screen.getByRole('navigation', { name: 'Primary' });
      expect(
        within(primary)
          .queryAllByRole('link', { current: 'page' })
          .map((link) => link.textContent),
      ).toEqual(labels);
    },
  );
});
