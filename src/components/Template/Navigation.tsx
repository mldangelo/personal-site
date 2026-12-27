'use client';

import Link from 'next/link';
import { useSelectedLayoutSegment } from 'next/navigation';

import routes from '@/data/routes';
import { smartQuotes } from '@/lib/typography';
import { AUTHOR_NAME } from '@/lib/utils';

import Hamburger from './Hamburger';
import ThemeToggle from './ThemeToggle';

export default function Navigation() {
  // The route tree, not the address. The 404 page is exported once and
  // hydrates at whatever address was asked for, so under `/writing/gone/` the
  // address names a section the markup does not, and React keeps the markup:
  // the link then stays unmarked on the section itself.
  const segment = useSelectedLayoutSegment();

  return (
    <header className="site-header">
      <div className="site-brand">
        <Link
          href="/"
          className="site-logo"
          aria-label={`${AUTHOR_NAME} — home`}
        >
          <span className="logo-text">md</span>
          <span className="logo-name">{smartQuotes(AUTHOR_NAME)}</span>
        </Link>
      </div>

      <nav className="nav-links" aria-label="Primary">
        {routes
          .filter((l) => !l.index && l.primary !== false)
          .map((l) => {
            const active = l.path === `/${segment}`;

            return (
              <Link
                key={l.label}
                href={l.path}
                className={`nav-link ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                {l.label}
              </Link>
            );
          })}
      </nav>

      <div className="nav-actions">
        <ThemeToggle />
        <Hamburger />
      </div>
    </header>
  );
}
