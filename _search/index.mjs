/* ==========================================================================
   Builds the documentation search index with Pagefind.
   --------------------------------------------------------------------------
   Run by `build_search_index` in the Rakefile, from this directory, after
   Antora has written the documentation into _site/documentation and before
   Jekyll runs and clone_versions copies stable, devel and nightly.

   Three kinds of record, in two indexes (see REFERENCE_FRAGMENTS for why):
   pages in /documentation/pagefind/, entries and callouts in
   /documentation/pagefind-reference/. Entries and callouts carry a `kind`
   filter and pages carry none, because the page's version already fills the
   one inline filter Pagefind reads from article.hbs:

   page   Every Antora page, read from the HTML. Only pages carrying
          data-pagefind-body are indexed, and partials/article.hbs is the only
          template that sets it, so the Jekyll pages, the 404 page and Antora's
          redirect stubs are all skipped.

   Pagefind's own unit is the page, with links to headings. That suits most
   sites, but much of this documentation's reference material sits where no
   heading reaches: table rows, definition lists, admonitions. On its own a
   search for `snapshot.mode` finds the page but cannot land on the row, and
   a warning matched halfway down a section is never shown, because a section
   gets one excerpt and one link. The two record kinds below fill that gap.

   entry  A named reference item, listed under "Reference" in the dialog and
          linked straight to its anchor: connector properties, JMX metrics,
          CLI commands, Operator schema fields.

   callout A spot inside a page, shown under that page ahead of its sections:
          admonitions (NOTE, TIP, IMPORTANT, WARNING, CAUTION), FAQ
          questions, and titled tables and examples. Those with an id link to
          it; the rest link with a text fragment (#:~:text=...) that makes the
          browser scroll to their opening words and highlight them.

   The documentation is rendered from the main debezium repository and its
   markup cannot change here, so everything is found by the shapes
   Asciidoctor renders:

     entry, table row    <a id="X"></a><a href="#X"><code>NAME</code></a>
                         The href is not required to match: about 55 per
                         version point elsewhere, and the anchor is the
                         one that exists.
     entry, definition   <div id="X" class="dlist"><dl><dt>
     list                <a href="#X"><code>NAME</code></a></dt>
                         How the MySQL and MariaDB pages lay out properties.
     callout, admonition <div class="admonitionblock TYPE">, text in
                         <td class="content">
     callout, FAQ        <dt class="hdlist1"><strong>QUESTION</strong></dt>,
                         sometimes in a <div id="X" class="dlist">
     callout, titled     <table id="X" class="tableblock"> with a <caption>,
     block               or <div id="X" class="exampleblock"> (and listing,
                         image) with a <div class="title">
   ========================================================================== */
import * as pagefind from 'pagefind';
import { readFileSync, readdirSync, rmSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITE = '../_site';
const DOCS = join(SITE, 'documentation');
const OUTPUT = join(DOCS, 'pagefind');
const REFERENCE_OUTPUT = join(DOCS, 'pagefind-reference');

// Entry descriptions beyond this are cut at a word boundary. The name is what
// people search for; the first sentences are there for context and to let
// "which property controls X" queries land.
const DESCRIPTION_LIMIT = 400;

// A name can hold placeholders in <em> (column.mask.hash.<em>hashAlgorithm</em>
// .with.salt.<em>salt</em>), and a definition-list term can carry a marker
// after the link (<em>Deprecated</em>), captured as the third group.
const ROW_ENTRY = /<a id="([^"]+)"><\/a><a href="#[^"]*"><code>((?:(?!<\/code>)[\s\S])+)<\/code><\/a>/g;
const DLIST_ENTRY = /<div id="([^"]+)" class="dlist">\s*<dl>\s*<dt class="hdlist1">(?:<a href="#[^"]*">)?<code>((?:(?!<\/code>)[\s\S])+)<\/code>(?:<\/a>)?((?:(?!<\/dt>)[\s\S])*)<\/dt>/g;
const FAQ = /<dt class="hdlist1"><strong>([\s\S]*?)<\/strong><\/dt>/g;
const FAQ_ANCHOR = /<div id="([^"]+)" class="dlist">\s*<dl>\s*$/;
const TITLED_BLOCK = /<(table|div) id="([^"]+)" class="(tableblock|exampleblock|listingblock|imageblock)\b[^"]*">/g;
const BLOCK_TITLE = /<(?:caption|div) class="title">([\s\S]*?)<\/(?:caption|div)>/;

// A bold definition-list term this short is a label ("Form Editor"), not a
// question or an error message.
const FAQ_MIN_LENGTH = 20;

// Callout text beyond this adds nothing to matching but weight to the index;
// a titled table can run to thousands of words.
const CALLOUT_LIMIT = 4000;
const HEADING = /<h([2-6]) id="[^"]*"[^>]*>([\s\S]*?)<\/h\1>/g;
const CALLOUT = /<div class="admonitionblock (\w+)">[\s\S]*?<td class="content">([\s\S]*?)<\/td>\s*<\/tr>\s*<\/table>\s*<\/div>/g;

// How many opening words of a callout the text fragment quotes. Enough to be
// unlikely to occur earlier on the same page, few enough that inline markup
// in the middle of a sentence rarely matters.
const FRAGMENT_WORDS = 8;

function fail(what, errors) {
  if (errors && errors.length) {
    console.error(`Search index: ${what} failed`);
    errors.forEach((e) => console.error(`  ${e}`));
    process.exit(1);
  }
}

function decode(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&');
}

// Inline tags vanish without a trace, so `<code>EXTENDED</code>,` reads
// "EXTENDED," as it renders; any other tag is a block boundary and becomes a
// space.
const INLINE_TAG = /<\/?(?:a|b|code|em|i|kbd|mark|span|strong|sub|sup)\b[^>]*>/g;

function text(html) {
  return decode(html.replace(INLINE_TAG, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function truncate(s, limit) {
  if (s.length <= limit) return s;
  const cut = s.lastIndexOf(' ', limit);
  return s.slice(0, cut > 0 ? cut : limit) + '…';
}

// Text fragment syntax gives `-`, `,` and `&` meanings of their own, so they
// are escaped on top of what encodeURIComponent already does.
function fragment(words) {
  return '#:~:text=' + encodeURIComponent(words).replace(/-/g, '%2D');
}

function sectionAt(headings, at) {
  let section = '';
  for (const h of headings) {
    if (h.at > at) break;
    section = h.title;
  }
  return section;
}

function htmlFiles(dir) {
  return readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith('.html') && !f.startsWith('pagefind' + sep))
    .map((f) => join(dir, f));
}

// The text that belongs to a table-row entry: the rest of its row, cell by
// cell, stopping at `end` if the row runs past it.
function rowText(html, from, end) {
  const row = html.indexOf('</tr>', from);
  if (row >= 0 && row < end) end = row;
  return html
    .slice(from, end)
    .split('</td>')
    .map(text)
    .filter(Boolean)
    .join(' \u00b7 ');
}

// A definition-list entry reads "Default value X Description Y ..."; shown
// the way a table row is, "X · Y ...".
function dlistText(html, from, end) {
  const t = text(html.slice(from, end));
  const m = t.match(/^Default value (.*?) Description (.*)$/);
  return m ? `${m[1]} \u00b7 ${m[2]}` : t;
}

function recordsOf(file) {
  const html = readFileSync(file, 'utf8');
  if (!html.includes('data-pagefind-body')) return [];

  const version = (html.match(/data-dbz-search-version="([^"]*)"/) || [])[1];
  const title = text((html.match(/<h1 class="page">([\s\S]*?)<\/h1>/) || [, ''])[1]);
  const url = '/' + relative(SITE, file).split(sep).join('/');
  const filtersFor = (kind) => ({ kind: [kind], ...(version ? { version: [version] } : {}) });

  const headings = [...html.matchAll(HEADING)].map((m) => ({ at: m.index, title: text(m[2]) }));

  // Everything an item's text may run up to: the next item of its own kind
  // or the next heading, whichever comes first, and never more than 8000
  // characters of markup.
  function endOf(at, starts) {
    let end = at + 8000;
    for (const s of starts) if (s > at) { end = Math.min(end, s); break; }
    for (const h of headings) if (h.at > at) { end = Math.min(end, h.at); break; }
    return end;
  }

  const records = [];

  /* ----------------------------------------------------------- entries */

  const entries = [
    ...[...html.matchAll(ROW_ENTRY)].map((m) => ({ m, read: rowText })),
    ...[...html.matchAll(DLIST_ENTRY)].map((m) => ({ m, read: dlistText })),
  ].sort((x, y) => x.m.index - y.m.index);
  const entryStarts = entries.map((e) => e.m.index);
  const seen = new Set();

  for (const { m, read } of entries) {
    const [whole, id, rawName, marker] = m;
    if (seen.has(id)) continue;
    seen.add(id);

    const name = text(rawName);
    const from = m.index + whole.length;
    const body = read(html, from, endOf(m.index, entryStarts));
    const flag = marker ? text(marker) : '';
    const description = truncate(flag ? `${flag} \u00b7 ${body}` : body, DESCRIPTION_LIMIT);

    records.push({
      url: `${url}#${id}`,
      // The name, plus the page title so that "oracle snapshot.mode" narrows
      // to Oracle's entry (Pagefind requires every term to match). Pagefind
      // also matches against the meta values below, so the description is
      // searchable too without being repeated here.
      content: `${name} ${title}`,
      language: 'en',
      meta: { title: name, page: title, section: sectionAt(headings, m.index), description, version: version || '' },
      filters: filtersFor('entry'),
      // Pagefind's relevance cannot single out an exact name. It indexes the
      // parts of a dotted name too, so snapshot.mode.configuration.based
      // .snapshot.data, which says "snapshot" twice, outscores snapshot.mode
      // itself; measured, the fourteen exact snapshot.mode entries ranked
      // 54th to 68th of 76. Among names that all match, the shortest is the
      // closest, so when a query names something the dialog sorts entries by
      // this key instead.
      sort: { length: String(name.length).padStart(4, '0') },
    });
  }

  /* ---------------------------------------------------------- callouts */

  // `label` is the tag the dialog shows (Warning, FAQ, Table), `heading`
  // the line beside it: the section for an admonition, the question or the
  // block title otherwise. `start`, when there is no id, is the text the
  // fragment quotes and the dialog looks for on the current page.
  function callout(at, label, heading, content, id, start) {
    records.push({
      url: id ? `${url}#${id}` : url + fragment(start),
      // No page title here, unlike entries: callouts are only ever shown
      // under their own page, so "oracle" alone should not match all of
      // Oracle's callouts.
      content: truncate(content, CALLOUT_LIMIT),
      language: 'en',
      meta: { title: label, page: title, section: heading, start: id ? '' : start, version: version || '' },
      filters: filtersFor('callout'),
    });
  }

  const opening = (t) => t.split(' ').slice(0, FRAGMENT_WORDS).join(' ');

  for (const m of html.matchAll(CALLOUT)) {
    const [, type, body] = m;
    const content = text(body);
    if (!content) continue;
    // Quote the first paragraph only: a text fragment has to match rendered
    // text, and a block boundary inside the quote can stop it matching.
    const firstBlock = text((body.match(/<p>([\s\S]*?)<\/p>/) || [, body])[1]);
    const label = type.charAt(0).toUpperCase() + type.slice(1);
    callout(m.index, label, sectionAt(headings, m.index), content, null, opening(firstBlock));
  }

  const faqs = [...html.matchAll(FAQ)].filter((m) => text(m[1]).length >= FAQ_MIN_LENGTH);
  const faqStarts = faqs.map((m) => m.index);
  for (const m of faqs) {
    const question = text(m[1]);
    const answer = text(html.slice(m.index + m[0].length, endOf(m.index, faqStarts)));
    const anchor = html.slice(Math.max(0, m.index - 200), m.index).match(FAQ_ANCHOR);
    callout(m.index, 'FAQ', question, `${question} ${answer}`, anchor && anchor[1], opening(question));
  }

  for (const m of html.matchAll(TITLED_BLOCK)) {
    const [whole, tag, id, kind] = m;
    const from = m.index + whole.length;
    const caption = html.slice(from, from + 600).match(BLOCK_TITLE);
    if (!caption) continue;
    // "Table 9. Connection configuration properties" -> the title alone; the
    // label already says what it is.
    const name = text(caption[1]).replace(/^(?:Table|Example|Figure|Listing) \d+\.\s*/, '');
    const close = tag === 'table' ? html.indexOf('</table>', from) : -1;
    const end = close > 0 ? close : endOf(m.index, []);
    const label = { tableblock: 'Table', exampleblock: 'Example', listingblock: 'Listing', imageblock: 'Figure' }[kind];
    callout(m.index, label, name, text(html.slice(from, end)), id);
  }

  return records;
}

// Two indexes, which the dialog merges into one search (mergeIndex).
//
// Pagefind writes one fragment file per record, holding the text shown for
// it. That is fine for pages, but every documentation version adds about
// 3,900 entries and callouts, which on their own came to some 33,000 files
// across the site. `maxFragments` bundles fragments into shared files, but it
// groups them blindly: in a single index a lookup for one 300-byte property
// would download a bundle holding whole pages, among them Oracle's at 100 KB.
// Kept apart, pages stay one file each, and the reference records, all of
// them small, bundle into a fixed number of small files.
//
// Both indexes cover every documentation version. The bundle count is
// therefore a total, not per version: about 30 records, roughly 10 KB, per
// bundle with twelve versions built.
const REFERENCE_FRAGMENTS = 1000;

const config = {
  forceLanguage: 'en',
  // Debezium property names are dotted and hyphenated (snapshot.mode,
  // max-batch-size). Keeping these inside a word lets a full name match
  // exactly; Pagefind still indexes the parts, so `snapshot` finds it too.
  includeCharacters: '.-_',
  excludeSelectors: [
    // The table of contents repeats every heading on the page.
    '#toc',
    // "You are viewing documentation for an outdated version" is on every
    // old page and is not what anybody is searching for.
    '.version-banner',
  ],
};

const pagesIndex = await pagefind.createIndex(config);
fail('creating the page index', pagesIndex.errors);
const referenceIndex = await pagefind.createIndex({ ...config, maxFragments: REFERENCE_FRAGMENTS });
fail('creating the reference index', referenceIndex.errors);

const pages = await pagesIndex.index.addDirectory({ path: SITE, glob: 'documentation/**/*.html' });
fail('indexing pages', pages.errors);

const counts = { entry: 0, callout: 0 };
for (const file of htmlFiles(DOCS)) {
  for (const record of recordsOf(file)) {
    const added = await referenceIndex.index.addCustomRecord(record);
    fail(`indexing ${record.url}`, added.errors);
    counts[record.filters.kind[0]]++;
  }
}

// Fragments from a previous build would otherwise linger beside the new ones.
for (const [index, output] of [[pagesIndex.index, OUTPUT], [referenceIndex.index, REFERENCE_OUTPUT]]) {
  rmSync(output, { recursive: true, force: true });
  const written = await index.writeFiles({ outputPath: output });
  fail(`writing ${output}`, written.errors);
}

const files = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).length;
console.log(`Search index: ${pages.page_count} pages in ${OUTPUT} (${files(OUTPUT)} files), ` +
  `${counts.entry} entries and ${counts.callout} callouts in ${REFERENCE_OUTPUT} (${files(REFERENCE_OUTPUT)} files)`);
await pagefind.close();
