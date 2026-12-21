/* ==========================================================================
   Debezium documentation search
   --------------------------------------------------------------------------
   A search dialog over the Pagefind indexes that `build_search_index` in the
   Rakefile writes to /documentation/pagefind/ (pages) and
   /documentation/pagefind-reference/ (entries and callouts), merged here. Pagefind splits the index into
   small chunks and the browser fetches only the ones a query needs, so search
   costs nothing until it is opened and stays light with every documentation
   version in one index.

   Opened by the button in the top bar, or by "/" or Ctrl/Cmd+K from anywhere
   on the page. Results are scoped to the version being read; the version
   picker widens that to another version or to all of them.

   The index holds two kinds of record (see _search/index.mjs):

     entry  a connector property, metric or other anchored name, linking to
            its row. Filtered by kind:entry, and listed first, under
            "Reference".
     callout
            a spot inside a page: an admonition, an FAQ question, a titled
            table or example. Linked by id where it has one and by text
            fragment otherwise. Filtered by kind:callout, and shown under its
            own page, ahead of that page's sections.
     page   a documentation page, with links to its best matching sections.
            Pages carry no kind, so they are everything that is neither.

   Each indexed page declares its version through the data-pagefind-filter on
   <article> in partials/article.hbs. The same value is read back here from
   data-dbz-search-version to pick the default scope.

   No dependencies, like dbz-antora.js. The dialog is built on first open so a
   page that never searches pays only for this file.
   ========================================================================== */
(function () {
  'use strict';

  var PAGEFIND_URL = '/documentation/pagefind/pagefind.js';
  var REFERENCE_URL = '/documentation/pagefind-reference/';
  var ALL = '';               // version picker value meaning "every version"
  var PAGE_SIZE = 10;         // pages rendered per "Show more"
  var SUB_RESULTS = 3;        // section links shown under each page
  var ENTRY_FIRST = 5;        // reference entries shown before "Show more"
  var ENTRY_SIZE = 10;        // reference entries added per "Show more"
  // Reference entries are re-ordered here (see rankEntries), which needs their
  // data, so only this many of Pagefind's best are considered.
  var ENTRY_POOL = 40;
  var CALLOUT_POOL = 30;      // best matching callouts loaded per query
  var CALLOUTS_PER_PAGE = 2;  // shown under each page, before its sections

  var pagefind = null;        // the loaded module, once import() resolves
  var loading = null;         // the pending import, so it only happens once
  var ready = false;          // the dialog's version picker is filled in
  var preparing = null;       // the pending load-and-fill for the dialog
  var dialog, input, picker, status, body;
  var groups = {};            // 'entry' and 'page': { section, list, more }
  var pages = [];             // Pagefind result handles for matching pages
  var pagesShown = 0;
  var entries = [];           // loaded, ranked data for matching entries
  var entriesShown = 0;
  var callouts = {};          // page path -> loaded data of its callouts
  var query = 0;              // bumped per search, so a slow one cannot win
  var opener = null;          // focus goes back here when the dialog closes

  function pageVersion() {
    var article = document.querySelector('[data-dbz-search-version]');
    return article ? article.getAttribute('data-dbz-search-version') : ALL;
  }

  function load() {
    if (!loading) {
      loading = import(PAGEFIND_URL).then(function (module) {
        pagefind = module;
        // Result URLs are relative to _site, which Pagefind indexed, but by
        // default it prefixes them with the bundle's parent directory,
        // /documentation/, which would double that segment.
        return pagefind.options({ baseUrl: '/', excerptLength: 24 }).then(function () {
          // Entries and callouts live in an index of their own, so their
          // small records can be bundled without dragging whole pages along
          // (see _search/index.mjs). Merged, the two search as one.
          return pagefind.mergeIndex(REFERENCE_URL, { baseUrl: '/' });
        }).then(function () {
          return pagefind.init();
        });
      });
    }
    return loading;
  }

  /* ------------------------------------------------------------ the dialog */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function group(kind, heading, onMore) {
    var section = el('section', 'dbz-search__group');
    section.hidden = true;
    var title = el('h2', 'dbz-search__group-title', heading);
    title.id = 'dbz-search-group-' + kind;
    section.setAttribute('aria-labelledby', title.id);
    var list = el('ol', 'dbz-search__results');
    var more = el('button', 'dbz-search__more', 'Show more');
    more.type = 'button';
    more.hidden = true;
    more.addEventListener('click', onMore);
    section.appendChild(title);
    section.appendChild(list);
    section.appendChild(more);
    body.appendChild(section);
    groups[kind] = { section: section, list: list, more: more };
  }

  function build() {
    dialog = el('dialog', 'dbz-search');
    dialog.setAttribute('aria-label', 'Search the documentation');

    var head = el('div', 'dbz-search__head');
    var icon = document.querySelector('[data-dbz-search-open] svg');
    if (icon) head.appendChild(icon.cloneNode(true));

    input = el('input', 'dbz-search__input');
    // Not type="search": there, Escape clears the text instead of closing
    // the dialog. inputmode and enterkeyhint keep the search keyboard on
    // touch devices.
    input.type = 'text';
    input.setAttribute('inputmode', 'search');
    input.setAttribute('enterkeyhint', 'search');
    input.placeholder = 'Search the documentation';
    input.setAttribute('aria-label', 'Search the documentation');
    input.setAttribute('aria-controls', 'dbz-search-body');
    input.autocomplete = 'off';
    input.spellcheck = false;
    head.appendChild(input);

    picker = el('select', 'dbz-search__version');
    picker.setAttribute('aria-label', 'Documentation version');
    head.appendChild(picker);

    var close = el('button', 'dbz-search__close', 'Esc');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close search');
    close.addEventListener('click', function () { dialog.close(); });
    head.appendChild(close);

    body = el('div', 'dbz-search__body');
    body.id = 'dbz-search-body';

    status = el('p', 'dbz-search__status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    body.appendChild(status);

    group('entry', 'Reference', function () { renderEntries(ENTRY_SIZE, true); });
    group('page', 'Pages', function () { renderPages(true); });

    dialog.appendChild(head);
    dialog.appendChild(body);
    document.body.appendChild(dialog);

    input.addEventListener('input', search);
    picker.addEventListener('change', function () {
      search();
      input.focus();
    });
    dialog.addEventListener('keydown', onDialogKey);
    body.addEventListener('click', onResultClick);
    dialog.addEventListener('close', function () {
      document.documentElement.classList.remove('is-clipped--dbz-search');
      if (opener) opener.focus();
    });
    // A click on the backdrop lands on the <dialog> itself, never on its
    // content, which fills the whole box.
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
  }

  function fillVersions() {
    var current = pageVersion();
    picker.textContent = '';
    picker.appendChild(new Option('All versions', ALL));
    return pagefind.filters().then(function (filters) {
      var versions = Object.keys((filters && filters.version) || {});
      // Newest first, as in the version menu: nightly, then by number.
      versions.sort(function (a, b) {
        if (a === 'nightly') return -1;
        if (b === 'nightly') return 1;
        var pa = a.split('.'), pb = b.split('.');
        for (var i = 0; i < Math.max(pa.length, pb.length); i++) {
          var d = (parseInt(pb[i], 10) || 0) - (parseInt(pa[i], 10) || 0);
          if (d) return d;
        }
        return 0;
      });
      versions.forEach(function (v) {
        picker.appendChild(new Option(v === 'nightly' ? 'nightly' : 'Version ' + v, v));
      });
      picker.value = versions.indexOf(current) >= 0 ? current : ALL;
    });
  }

  function open() {
    opener = document.activeElement;
    if (!dialog) build();
    if (!dialog.open) {
      dialog.showModal();
      document.documentElement.classList.add('is-clipped--dbz-search');
    }
    input.focus();
    input.select();

    if (!preparing) {
      status.textContent = 'Loading search…';
      preparing = load()
        .then(fillVersions)
        .then(function () {
          ready = true;
          status.textContent = '';
          if (input.value) search();
        })
        .catch(function () {
          // The index is only built by `rake build` and `rake preview`; a page
          // served some other way, or a failed build, has none. Opening the
          // dialog again tries again.
          status.textContent = 'Search is not available right now.';
          loading = null;
          preparing = null;
        });
    }
  }

  /* ------------------------------------------------------------ searching */

  function clear() {
    pages = [];
    entries = [];
    callouts = {};
    pagesShown = 0;
    entriesShown = 0;
    ['entry', 'page'].forEach(function (kind) {
      groups[kind].list.textContent = '';
      groups[kind].more.hidden = true;
      groups[kind].section.hidden = true;
    });
  }

  function pathOf(url) {
    return url.split('#')[0].replace(/index\.html$/, '');
  }

  // A word that reads as an identifier rather than prose: dotted, snake,
  // kebab or camel case (snapshot.mode, max_string_size, MilliSecondsBehind
  // Source). Plain words like `snapshot` do not count.
  function namesSomething(term) {
    return term.split(/\s+/).some(function (w) {
      return /[._-]/.test(w) || /[a-z][A-Z]/.test(w);
    });
  }

  function filtersFor(kind, term) {
    var filters = kind === 'page'
      ? { not: { kind: { any: ['entry', 'callout'] } } }
      : { kind: kind };
    if (picker.value) filters.version = picker.value;
    var options = { filters: filters };
    // When the query names something, entries are listed shortest name first
    // instead of by Pagefind's relevance, which ranks an exact name below
    // longer names that repeat its parts (see `sort` in _search/index.mjs).
    // For prose queries relevance stays: shortest-first would put any short
    // name whose description mentions the word ahead of better matches.
    if (kind === 'entry' && namesSomething(term)) options.sort = { length: 'asc' };
    return options;
  }

  // An exact name goes first, and among equals the page being read; the
  // same property on fifteen connectors otherwise ties. Any one word of the
  // query counts, so `oracle snapshot.mode` still puts snapshot.mode ahead of
  // snapshot.mode.custom.name.
  function rankEntries(data, term) {
    var here = pathOf(location.pathname);
    var words = term.toLowerCase().split(/\s+/);
    return data
      .map(function (d, i) {
        var score = 0;
        if (words.indexOf((d.meta.title || '').toLowerCase()) >= 0) score += 2;
        if (pathOf(d.url) === here) score += 1;
        return { d: d, score: score, i: i };
      })
      .sort(function (a, b) { return b.score - a.score || a.i - b.i; })
      .map(function (x) { return x.d; });
  }

  function search() {
    if (!ready) return;
    var term = input.value.trim();
    var id = ++query;

    if (!term) {
      clear();
      status.textContent = '';
      return;
    }

    // debouncedSearch resolves to null when a later call superseded it. The
    // other two are plain searches: by the time they run the first has
    // already waited out the debounce.
    pagefind.debouncedSearch(term, filtersFor('page', term), 200).then(function (pageResponse) {
      if (!pageResponse || id !== query) return null;
      return Promise.all([
        pagefind.search(term, filtersFor('entry', term)),
        pagefind.search(term, filtersFor('callout', term)),
      ]).then(function (responses) {
        if (id !== query) return null;
        var entryResponse = responses[0];
        var loadAll = function (response, pool) {
          return Promise.all(response.results.slice(0, pool).map(function (r) { return r.data(); }));
        };
        return Promise.all([
          loadAll(entryResponse, ENTRY_POOL),
          loadAll(responses[1], CALLOUT_POOL),
        ]).then(function (data) {
          if (id !== query) return;
          clear();
          pages = pageResponse.results;
          entries = rankEntries(data[0], term);
          data[1].forEach(function (d) {
            var path = pathOf(d.url);
            (callouts[path] = callouts[path] || []).push(d);
          });

          if (!pages.length && !entries.length) {
            status.textContent = picker.value
              ? 'No results in this version. Try "All versions".'
              : 'No results.';
            return;
          }
          var parts = [];
          // Count what can be shown. Only the best ENTRY_POOL matches are
          // loaded and ranked, so beyond that the figure is a floor.
          if (entries.length) {
            var more = entryResponse.results.length > entries.length ? '+' : '';
            parts.push(entries.length === 1 && !more ? '1 reference entry'
              : entries.length + more + ' reference entries');
          }
          if (pages.length) parts.push(pages.length === 1 ? '1 page' : pages.length + ' pages');
          status.textContent = parts.join(', ');

          renderEntries(ENTRY_FIRST, false);
          renderPages(false);
        });
      });
    });
  }

  function renderEntries(count, moveFocus) {
    var g = groups.entry;
    var first = entriesShown;
    var batch = entries.slice(first, first + count);
    entriesShown += batch.length;
    g.section.hidden = !entries.length;
    g.more.hidden = entriesShown >= entries.length;
    batch.forEach(function (d) { g.list.appendChild(renderEntry(d)); });
    focusFirst(g.list, first, moveFocus);
  }

  function renderPages(moveFocus) {
    var g = groups.page;
    var id = query;
    var first = pagesShown;
    var batch = pages.slice(first, first + PAGE_SIZE);
    pagesShown += batch.length;
    g.section.hidden = !pages.length;
    g.more.hidden = pagesShown >= pages.length;

    Promise.all(batch.map(function (r) { return r.data(); })).then(function (data) {
      if (id !== query) return;
      data.forEach(function (d) { g.list.appendChild(renderPage(d)); });
      focusFirst(g.list, first, moveFocus);
    });
  }

  // After "Show more", focus the first of the newly added results.
  function focusFirst(list, index, moveFocus) {
    if (!moveFocus) return;
    var link = list.children[index] && list.children[index].querySelector('a');
    if (link) link.focus();
  }

  function badge(link, version) {
    if (!picker.value && version) {
      link.appendChild(el('span', 'dbz-search__badge', version));
    }
  }

  function excerpt(html) {
    var node = el('span', 'dbz-search__excerpt');
    // Pagefind escapes the indexed text and adds only <mark> around the hits.
    node.innerHTML = html;
    return node;
  }

  function renderEntry(d) {
    var item = el('li', 'dbz-search__result dbz-search__result--entry');
    var link = el('a', 'dbz-search__page');
    link.href = d.url;
    link.appendChild(el('code', 'dbz-search__name', d.meta.title));
    badge(link, d.meta.version);
    var where = [d.meta.page, d.meta.section].filter(Boolean).join(' › ');
    if (where) link.appendChild(el('span', 'dbz-search__where', where));
    if (d.meta.description) {
      link.appendChild(el('span', 'dbz-search__excerpt', d.meta.description));
    }
    item.appendChild(link);
    return item;
  }

  function renderPage(page) {
    var item = el('li', 'dbz-search__result');

    var link = el('a', 'dbz-search__page');
    link.href = page.url;
    link.appendChild(el('span', 'dbz-search__title', page.meta.title || page.url));
    badge(link, page.meta.version);
    link.appendChild(excerpt(page.excerpt));
    item.appendChild(link);

    // Sections of the page that matched, as deep links. Pagefind lists the
    // page's own top as a sub result when it has text before the first
    // heading; that one duplicates the page link above.
    var subs = (page.sub_results || []).filter(function (s) {
      return s.url !== page.url;
    }).slice(0, SUB_RESULTS);

    var notes = (callouts[pathOf(page.url)] || []).slice(0, CALLOUTS_PER_PAGE);

    if (notes.length || subs.length) {
      var sections = el('ul', 'dbz-search__sections');
      notes.forEach(function (c) {
        var li = el('li');
        var a = el('a', 'dbz-search__section dbz-search__section--callout');
        a.href = c.url;
        // Lets onResultClick find the admonition itself on the current page.
        a.setAttribute('data-dbz-callout-start', c.meta.start || '');
        var title = el('span', 'dbz-search__section-title');
        // Two full class strings rather than one assembled from the type, as
        // elsewhere on the site.
        var caution = /^(warning|caution|important)$/i.test(c.meta.title);
        title.appendChild(el('span', caution
          ? 'dbz-search__callout-type dbz-search__callout-type--caution'
          : 'dbz-search__callout-type', c.meta.title));
        if (c.meta.section) title.appendChild(document.createTextNode(' ' + c.meta.section));
        a.appendChild(title);
        a.appendChild(excerpt(c.excerpt));
        li.appendChild(a);
        sections.appendChild(li);
      });
      subs.forEach(function (s) {
        var li = el('li');
        var a = el('a', 'dbz-search__section');
        a.href = s.url;
        a.appendChild(el('span', 'dbz-search__section-title', s.title));
        a.appendChild(excerpt(s.excerpt));
        li.appendChild(a);
        sections.appendChild(li);
      });
      item.appendChild(sections);
    }
    return item;
  }

  /* ------------------------------------------------------------ following */

  // The admonition or FAQ question on this page whose text begins with the
  // callout's quoted opening words, compared the way a text fragment would:
  // whitespace collapsed. Callouts with an id never get here; they are found
  // by id like any other target.
  function findCallout(start) {
    var want = start.replace(/\s+/g, ' ').trim();
    var blocks = document.querySelectorAll(
      'article.doc .admonitionblock td.content, article.doc dt.hdlist1'
    );
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].textContent.replace(/\s+/g, ' ').trim().indexOf(want) === 0) {
        return blocks[i].closest('.admonitionblock') || blocks[i];
      }
    }
    return null;
  }

  // A result on another page is an ordinary navigation. The bundle's site.js
  // scrolls an #id target clear of the fixed bars once that page loads, and a
  // callout's text fragment is scrolled to and highlighted by the browser.
  // A result on this page only changes the hash: nothing reloads, the dialog
  // would stay open, and neither of those happens. So that case is handled
  // here: ids with the offset site.js uses, callouts by finding the block.
  function onResultClick(event) {
    var link = event.target.closest && event.target.closest('a');
    if (!link) return;
    var url = new URL(link.href, location.href);
    var samePage = pathOf(url.pathname) === pathOf(location.pathname);
    var start = link.getAttribute('data-dbz-callout-start');

    if (samePage && start) {
      var block = findCallout(start);
      if (block) {
        event.preventDefault();
        opener = null;
        dialog.close();
        block.scrollIntoView({ block: 'center' });
        block.classList.remove('dbz-search-flash');
        void block.offsetWidth; // restart the animation on a repeat visit
        block.classList.add('dbz-search-flash');
        if (!block.hasAttribute('tabindex')) block.setAttribute('tabindex', '-1');
        block.focus({ preventScroll: true });
        return;
      }
    }

    var target = samePage && !start && url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));

    if (!target) {
      opener = null;
      dialog.close();
      return;
    }
    event.preventDefault();
    opener = null;
    dialog.close();
    history.pushState(null, '', url.hash);
    var toolbar = document.querySelector('.toolbar');
    var offset = toolbar ? toolbar.getBoundingClientRect().bottom : 0;
    window.scrollTo(0, target.getBoundingClientRect().top + window.pageYOffset - offset);
    // Move keyboard focus to where the reader now is, not back to the button.
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  /* ------------------------------------------------------------- keyboard */

  // Up and down walk the input and every result link in order, across both
  // groups. Enter on the input follows the first result. Tab keeps working as
  // usual.
  function onDialogKey(event) {
    var links = Array.prototype.slice.call(body.querySelectorAll('a'));
    var at = links.indexOf(document.activeElement);

    if (event.key === 'ArrowDown') {
      if (at < links.length - 1) links[at + 1].focus();
      event.preventDefault();
    } else if (event.key === 'ArrowUp') {
      if (at > 0) links[at - 1].focus();
      else if (at === 0) input.focus();
      if (at >= 0) event.preventDefault();
    } else if (event.key === 'Enter' && document.activeElement === input && links.length) {
      links[0].click();
      event.preventDefault();
    }
  }

  function isTyping(target) {
    if (!target) return false;
    var tag = target.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
  }

  function onGlobalKey(event) {
    if (dialog && dialog.open) return;
    var shortcut = (event.key === 'k' || event.key === 'K') && (event.ctrlKey || event.metaKey);
    var slash = event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(event.target);
    if (shortcut || slash) {
      event.preventDefault();
      open();
    }
  }

  /* ------------------------------------------------------------------ init */

  function init() {
    var triggers = document.querySelectorAll('[data-dbz-search-open]');
    // <dialog> is the one hard requirement; without it the button stays hidden.
    if (!triggers.length || typeof HTMLDialogElement !== 'function') return;

    Array.prototype.forEach.call(triggers, function (btn) {
      btn.hidden = false;
      btn.addEventListener('click', open);
      // Start fetching the index entry point as soon as somebody shows intent.
      btn.addEventListener('pointerenter', function () { load().catch(function () { loading = null; }); }, { once: true });
    });
    document.addEventListener('keydown', onGlobalKey);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
