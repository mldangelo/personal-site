import { astToMarkdown, parser, RuleType } from 'markdown-to-jsx/markdown';

/** What opens an HTML comment, and what closes one. */
const OPENER = '<!--';
const CLOSER = '-->';

const isNode = (value) =>
  value !== null && typeof value === 'object' && 'type' in value;

/**
 * Markdown as a reader may see it: without HTML comments, or reference
 * definitions. The renderers are client components, so the source they are
 * given travels in every page's payload, and a note an author hid in a
 * comment, or in a definition nothing cites, is one download away even
 * though no page shows it.
 *
 * Server-side only: it loads a second entry of the Markdown library. A source
 * with nothing to remove comes back unchanged. Otherwise it is rewritten from
 * its parse, which states each used reference inline, so a definition stays
 * only where text kept as written still cites it: a footnote's body, or a raw
 * HTML block's.
 *
 * In that text only the parser knows a comment from code that shows one. So
 * every comment opener is numbered before parsing, and one is left alone only
 * where the parse returns its number inside code or an attribute: any other
 * opens a comment, which goes with its closer, including one in a body the
 * parser does not read.
 *
 * @param {string} source
 * @returns {string}
 */
export function publishedMarkdown(source) {
  // What an opener is numbered with: a word the source does not hold, then
  // the number in the case of as many letters as the largest needs. In
  // letters alone, nothing the rewrite escapes or encodes can change it. In
  // their case alone, two labels alike still match, since a label finds its
  // definition whatever its case.
  let word = 'commentopener';
  while (source.toLowerCase().includes(word)) word += 'q';
  const width = source.split(OPENER).length.toString(2).length;
  const number = new RegExp(`${word}([aA]{${width}})`, 'g');
  const numberedOpener = new RegExp(OPENER + number.source, 'g');

  /** Text the rewrite reproduces as written rather than from its parse. */
  const verbatim = [];
  /** The numbers of the openers the parser reads as text, not as comments. */
  const shown = new Set();
  let removed = false;

  // Code shows a reader what it holds, and an attribute's value is the
  // element's own.
  function readShown(value) {
    if (Array.isArray(value)) {
      for (const item of value) readShown(item);
    } else if (isNode(value)) {
      const texts =
        value.type === RuleType.codeInline || value.type === RuleType.codeBlock
          ? [value.text]
          : Object.values(value.attrs ?? {});
      for (const text of texts) {
        if (typeof text !== 'string') continue;
        for (const [, opener] of text.matchAll(number)) shown.add(opener);
      }
      for (const child of Object.values(value)) readShown(child);
    }
  }

  /** Source kept as written, without the comments in it. */
  function withoutHidden(text) {
    let kept = '';
    let from = 0;
    for (const opener of text.matchAll(numberedOpener)) {
      // One inside a comment already cut opens nothing.
      if (opener.index < from || shown.has(opener[1])) continue;
      const closer = text.indexOf(CLOSER, opener.index);
      if (closer === -1) break;
      kept += text.slice(from, opener.index);
      from = closer + CLOSER.length;
      removed = true;
    }
    return kept + text.slice(from);
  }

  // Children are arrays of nodes; list items and table rows nest them deeper.
  function prune(items) {
    return items
      .filter((item) => {
        if (isNode(item) && item.type === RuleType.htmlComment) {
          removed = true;
          return false;
        }
        return true;
      })
      .map((item) => {
        if (Array.isArray(item)) return prune(item);
        if (!isNode(item)) return item;
        for (const [key, value] of Object.entries(item)) {
          if (Array.isArray(value)) item[key] = prune(value);
        }
        // Raw HTML is written back from its source. The parser keeps that
        // source in internal fields whose minified names change between
        // releases, so every string the node carries is cleaned, not the
        // fields one release happens to name.
        if (item.type === RuleType.htmlBlock) {
          for (const [key, value] of Object.entries(item)) {
            if (key === 'tag' || typeof value !== 'string') continue;
            item[key] = withoutHidden(value);
            verbatim.push(item[key].toLowerCase());
          }
        }
        return item;
      });
  }

  let openers = 0;
  const parsed = parser(
    source.replaceAll(OPENER, () => {
      const digits = (openers++).toString(2).padStart(width, '0');
      return OPENER + word + digits.replaceAll('0', 'a').replaceAll('1', 'A');
    }),
  );
  const refs =
    parsed.find((node) => node.type === RuleType.refCollection)?.refs ?? {};
  const footnotes = Object.keys(refs)
    .filter((label) => label.startsWith('^'))
    .map((label) => refs[label]);

  readShown(parsed);
  // A footnote's body is kept as source too, and the renderer reads it with
  // inline rules. The parser has none to offer, but reads a paragraph that
  // way: on one line and behind a word, nothing in the body opens a block.
  for (const footnote of footnotes) {
    readShown(parser(`a ${footnote.target.replace(/\s+/g, ' ')}`));
  }

  const ast = prune(parsed);
  for (const footnote of footnotes) {
    footnote.target = withoutHidden(footnote.target);
    verbatim.push(footnote.target.toLowerCase());
  }

  for (const label of Object.keys(refs)) {
    const cited =
      label.startsWith('^') ||
      verbatim.some((text) => text.includes(`[${label.toLowerCase()}]`));
    if (!cited) {
      delete refs[label];
      removed = true;
    }
  }

  return removed ? astToMarkdown(ast).replace(number, '') : source;
}
