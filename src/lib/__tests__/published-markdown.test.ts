import { describe, expect, it } from 'vitest';

import { publishedMarkdown } from '../published-markdown.mjs';

describe('publishedMarkdown', () => {
  it('passes a source with nothing to remove through untouched', () => {
    const source = 'Text with [a link](https://example.com).\n\n- An item\n';

    expect(publishedMarkdown(source)).toBe(source);
  });

  it('drops comments and definitions, and keeps code and what footnotes cite', () => {
    const published = publishedMarkdown(
      [
        'Text [a][ref] <!-- inline note --> `<!-- code -->`.[^1]',
        '',
        '<!--',
        'A block note',
        '-->',
        '',
        '- An item <!-- list note -->',
        '',
        '<div>Raw <!-- raw note --></div>',
        '',
        '```html',
        '<!-- fenced -->',
        '```',
        '',
        '[ref]: https://a.example',
        '[unused]: https://unused.example',
        '[cited]: https://cited.example',
        '[^1]: A footnote citing [the source][cited] <!-- footnote note --> `<!-- kept -->`.',
      ].join('\n'),
    );

    expect(published).not.toMatch(
      /inline note|block note|list note|raw note|footnote note|unused/i,
    );
    expect(published).toContain('[a](https://a.example)');
    expect(published).toContain('`<!-- code -->`');
    expect(published).toContain('<!-- fenced -->');
    expect(published).toContain('`<!-- kept -->`');
    expect(published).toContain('[cited]: https://cited.example');
  });

  // A definition is used where a label cites it, not wherever its address
  // appears: its label and title are the author's own words.
  it('drops a definition no label cites, even when a link shares its address', () => {
    const published = publishedMarkdown(
      '[read](https://example.com)\n\n[internal-note]: https://example.com "Not approved"\n',
    );

    expect(published).not.toMatch(/internal-note|Not approved/);
    expect(published).toContain('[read](https://example.com)');
  });

  // A block that spans lines is written back from the parser's own copy of
  // its source, which is where a comment would otherwise survive.
  it('drops a comment inside raw HTML that spans lines, and keeps its code', () => {
    const published = publishedMarkdown(
      [
        '<details>',
        '<summary>Numbers</summary>',
        '<p>Spend. <!-- nested note --> Write `<!-- shown -->` to hide one.</p>',
        '</details>',
      ].join('\n'),
    );

    expect(published).not.toContain('nested note');
    expect(published).toContain('`<!-- shown -->`');
  });

  // Backticks make code only where the parser reads them as code.
  it.each([
    ['a footnote', 'Text.[^1]\n\n[^1]: A note <!-- hidden `code` --> ends.'],
    [
      'raw HTML',
      '<div>Raw <!-- hidden `code` --> ends \\`<!-- hidden -->\\`.</div>',
    ],
    ['a raw pre', '<pre>\nline `<!-- hidden -->`\n</pre>'],
  ])('drops a comment that only looks like code in %s', (_, source) => {
    expect(publishedMarkdown(source)).not.toContain('hidden');
  });

  // Each opener is judged alone: one that code shows is no cover for the next.
  it.each([
    [
      'after an opener that code shows',
      'Text.[^1]\n\n[^1]: Use `<!--` to start one. <!-- hidden -->',
    ],
    [
      "in a footnote's later paragraph",
      'Text.[^1]\n\n[^1]: A note.\n\n    More of it. <!-- hidden -->',
    ],
  ])('drops a comment %s', (_, source) => {
    expect(publishedMarkdown(source)).not.toContain('hidden');
  });

  it('drops a comment that code elsewhere shows whole', () => {
    const published = publishedMarkdown(
      '<div>\n\nRaw. <!-- note -->\n\n</div>\n\nWrite `<!-- note -->` to hide one.',
    );

    expect(published).not.toContain('Raw. <!--');
    expect(published).toContain('`<!-- note -->`');
  });

  it('keeps what an attribute holds', () => {
    expect(
      publishedMarkdown(
        '<div title="a <!-- b --> c">Raw <!-- hidden --></div>',
      ),
    ).toContain('title="a <!-- b --> c"');
  });

  // A label is matched to its definition by its text, whatever numbers its openers.
  it('keeps a reference link whose label shows a comment', () => {
    expect(
      publishedMarkdown(
        'See [the `<!-- c -->` syntax]. <!-- hidden -->\n\n[the `<!-- c -->` syntax]: https://c.example',
      ),
    ).toContain('https://c.example');
  });

  // The rewrite encodes an address, and whatever numbered an opener inside it.
  it('leaves no trace in what it keeps', () => {
    expect(
      publishedMarkdown('[a](https://a.example/?q=<!--b-->) <!-- hidden -->'),
    ).toMatch(/q=(<|%3C)!--b--(>|%3E)\)/);
  });

  // Raw HTML is written back as authored, so a definition it cites stays.
  it('keeps a definition cited from inside raw HTML', () => {
    expect(
      publishedMarkdown(
        '<div>\n\n[x][keep]\n\n</div>\n\n[keep]: https://keep.example\n',
      ),
    ).toContain('[keep]: https://keep.example');
  });
});
