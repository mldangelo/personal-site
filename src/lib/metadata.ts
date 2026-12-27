import type { Metadata } from 'next';

import profile from '@/data/profile.json';
import { CARD_SIZE, HOME_CARD_PATH } from './share-cards.mjs';
import { AUTHOR_NAME, SITE_URL, TWITTER_HANDLE } from './utils';

interface PageMetadataOptions {
  title: string;
  description: string;
  path?: `/${string}`;
}

/**
 * The share card is a fixed design that does not render the page title, so
 * the alt text describes the card rather than claiming the title appears in
 * the image. Role and employer come from the profile so they change in one
 * place, just as the stats page and OG script read shared profile facts.
 */
const SHARE_IMAGE_ALT = `${AUTHOR_NAME} — ${profile.role} at ${profile.employer}`;

/**
 * The OpenGraph and Twitter blocks every page needs.
 *
 * A route-level `openGraph` object replaces the inherited one wholesale
 * rather than merging, so anything omitted here vanishes from that page.
 * Callers that build their own metadata (blog posts) should spread these.
 */
export const sharedOpenGraph: Metadata['openGraph'] = {
  locale: 'en_US',
  siteName: AUTHOR_NAME,
  images: [
    {
      url: HOME_CARD_PATH,
      width: CARD_SIZE.width,
      height: CARD_SIZE.height,
      alt: SHARE_IMAGE_ALT,
    },
  ],
};

export const sharedTwitter: Metadata['twitter'] = {
  card: 'summary_large_image',
  site: TWITTER_HANDLE,
  creator: TWITTER_HANDLE,
  images: [HOME_CARD_PATH],
};

/**
 * The feed, for a reader handed a page instead of `/feed.xml`: the homepage,
 * the writing index, or a post. A route-level `alternates` replaces the
 * inherited one, so each of those pages spreads this beside its canonical.
 */
export const feedAlternates = {
  types: { 'application/rss+xml': '/feed.xml' },
} satisfies Metadata['alternates'];

export function createPageMetadata({
  title,
  description,
  path,
}: PageMetadataOptions): Metadata {
  // Joined, not resolved: `new URL('/about/', SITE_URL)` drops a base path.
  const absoluteUrl = path ? `${SITE_URL}${path}` : undefined;
  const pageTitle = `${title} | ${AUTHOR_NAME}`;

  return {
    title,
    description,
    // Canonical is emitted wherever the page has a stable URL. `not-found`
    // passes no path, because a 404 has no canonical route in a static export.
    ...(absoluteUrl ? { alternates: { canonical: absoluteUrl } } : {}),
    openGraph: {
      ...sharedOpenGraph,
      type: 'website',
      title: pageTitle,
      description,
      ...(absoluteUrl ? { url: absoluteUrl } : {}),
    },
    twitter: {
      ...sharedTwitter,
      title: pageTitle,
      description,
    },
  };
}
