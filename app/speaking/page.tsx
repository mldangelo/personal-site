import type { Metadata } from 'next';
import Link from 'next/link';

import { SchemaGraph } from '@/components/Schema';
import Entry from '@/components/Speaking/Entry';
import PageWrapper from '@/components/Template/PageWrapper';
import { getAppearances } from '@/data/speaking';
import { createPageMetadata } from '@/lib/metadata';
import { collectionPageNode, sectionPageNodes } from '@/lib/schema';
import { AUTHOR_NAME } from '@/lib/utils';

const PAGE_TITLE = 'Speaking';

const SPEAKING_DESCRIPTION = `Panels, roundtables, and demos on AI security by ${AUTHOR_NAME}: prompt injection, agent security, and red teaming LLM applications.`;

export const metadata: Metadata = createPageMetadata({
  title: PAGE_TITLE,
  description: SPEAKING_DESCRIPTION,
  path: '/speaking/',
});

export default function SpeakingPage() {
  const appearances = getAppearances();

  return (
    <PageWrapper>
      <SchemaGraph
        nodes={sectionPageNodes(
          collectionPageNode,
          '/speaking/',
          PAGE_TITLE,
          SPEAKING_DESCRIPTION,
        )}
      />
      {/* The register's layout classes are shared with /projects. */}
      <div className="projects-page">
        <header className="projects-header">
          <h1 className="page-title">{PAGE_TITLE}</h1>
          <p className="page-subtitle page-prose">
            I talk about security for AI systems: prompt injection, agent
            security, and red teaming LLM applications. Most of it comes from
            building Promptfoo and now working on cyber products at OpenAI.
            Organizing an event? <Link href="/contact/">Get in touch</Link>.
          </p>
        </header>

        <section className="projects-group" aria-labelledby="speaking-public">
          <div className="section-header">
            <h2 id="speaking-public" className="section-heading">
              Selected sessions
            </h2>
          </div>
          <ol className="projects-register">
            {appearances.map((appearance) => (
              <li key={appearance.link}>
                <Entry data={appearance} />
              </li>
            ))}
          </ol>
        </section>

        <section className="projects-group" aria-labelledby="speaking-private">
          <div className="section-header">
            <h2 id="speaking-private" className="section-heading">
              Closed-door sessions
            </h2>
          </div>
          <p className="page-prose">
            Beyond the sessions listed here, I run many closed-door sessions
            with security and engineering teams on behalf of OpenAI. If you’re
            organizing an event or working on the same problems,{' '}
            <Link href="/contact/">get in touch</Link>.
          </p>
        </section>
      </div>
    </PageWrapper>
  );
}
