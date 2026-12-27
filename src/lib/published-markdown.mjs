import { astToMarkdown, parser, RuleType } from 'markdown-to-jsx/markdown';

/** A run of source shaped like an HTML comment. */
const COMMENT = /<!--[\s\S]*?-->/g;
/** A private-use character, which no source holds, to number a run with. */
const MARK = '\uE000';
const NUMBER = new RegExp(`${MARK}(\\d+)${MARK}`, 'g');
const NUMBERED_RUN = new RegExp(`<!--${NUMBER.source}[\\s\\S]*?-->`, 'g');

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
 * every run shaped like a comment is numbered before parsing, and one stays
 * only where the parse returns its number inside code: any other goes,
 * including one in a body the parser does not read.
 *
 * @param {string} source
 * @returns {string}
 */
export function publishedMarkdown(source) {
  /** Text the rewrite reproduces as written rather than from its parse. */
  const verbatim = [];
  /** The numbers of the runs that sit in code, which a reader is shown. */
  const shown = new Set();
  let removed = false;

  function readCode(value) {
    if (Array.isArray(value)) {
      for (const item of value) readCode(item);
    } else if (isNode(value)) {
      if (
        value.type === RuleType.codeInline ||
        value.type === RuleType.codeBlock
      ) {
        for (const [, number] of value.text.matchAll(NUMBER)) shown.add(number);
      }
      for (const child of Object.values(value)) readCode(child);
    }
  }

  /** Source kept as written, without the runs no reader is shown. */
  function withoutHidden(text) {
    return text.replace(NUMBERED_RUN, (run, number) => {
      if (shown.has(number)) return run;
      removed = true;
      return '';
    });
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

  let runs = 0;
  const parsed = parser(
    source.replace(
      COMMENT,
      (run) => `<!--${MARK}${runs++}${MARK}${run.slice(4)}`,
    ),
  );
  const refs =
    parsed.find((node) => node.type === RuleType.refCollection)?.refs ?? {};
  const footnotes = Object.keys(refs)
    .filter((label) => label.startsWith('^'))
    .map((label) => refs[label]);

  readCode(parsed);
  // A footnote's body is kept as source too, and read with inline rules.
  for (const footnote of footnotes) {
    readCode(parser(footnote.target, { forceInline: true }));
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

  return removed ? astToMarkdown(ast).replace(NUMBER, '') : source;
}
