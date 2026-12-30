import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Appearance } from '@/data/speaking';
import Entry from '../../Speaking/Entry';

const session: Appearance = {
  title: 'Code review',
  format: 'Fireside chat',
  date: '2026-01-08',
  place: 'Online',
  desc: 'Hosted by Example.',
  link: null,
};

describe('Speaking entry', () => {
  it('keeps the session readable without link cues when there is no destination', () => {
    render(<Entry data={session} />);

    expect(screen.getByRole('heading', { name: session.title })).toBeVisible();
    expect(screen.getByText(session.desc)).toBeVisible();
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByText('↗')).toBeNull();
    expect(screen.queryByText(/opens in a new tab/)).toBeNull();
  });

  it('includes the host, place and new-tab warning in a linked session’s name', () => {
    const link = 'https://example.org/session';
    render(<Entry data={{ ...session, link }} />);

    const row = screen.getByRole('link', {
      name: /Online Code review Hosted by Example\. \(opens in a new tab\)/,
    });
    expect(row).toHaveAttribute('href', link);
    expect(row).toHaveAttribute('target', '_blank');
    expect(screen.getByText('↗')).toHaveAttribute('aria-hidden', 'true');
  });
});
