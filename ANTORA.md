# Antora Integration

Debezium now makes use of the [Antora framework](http://www.antora.org) to build parts of website documentation.  The Antora framework is bundled as part of the published `debezium/website-builder` docker image found on Docker hub that this repository uses for building the site's contents.

## How it works

The build process now includes one additional step prior to calling Jekyll, which is to call:

```
antora playbook.yml
```

The `playbook.yml` file is what describes to Antora where and how the documentation should be rendered.  More information on this file's structure can be found [here](https://docs.antora.org/antora/2.1/playbook/).

## Antora UI 

The Debezium Antora integration currently uses the [antora-default-ui](https://gitlab.com/antora/antora-ui-default) with some minor changes.  In this repository there is a directory called `_antora_\supplemental_ui` where the Antora UI specific overrides are provided.  In short, any file from the default-ui bundle can be overwritten with a new, customized version by using the default-ui layout structure and providing our own custom file to replace the default implementation.

## Running Antora manually

There are times where one may find it useful to regenerate just the Antora documentation while running the website in preview mode.

You must first start the docker container for previewing the website, as described in this [README section](./README.md#22-using-the-container-image---generate-debezium-docs-from-local-repo).  If you want Antora to generate docs from your local Debezium repo, it is **important** to include the volume mapping for the local Debezium repo as described.

To run Antora manually, simply open a bash session to the already running website-builder container:

```
docker exec -it website-builder bash
```

Once in the container, navigate to the `/site` directory.

To regenerate the documentation from the local checked-out copy of the Debezium repo (author mode), enter the following.


```
antora playbook_author.yml
```

To regenerate the documentation by cloning the remote Debezium repository from GitHub, enter the following:


```
antora playbook.yml
```

## Documentation search

The search in the documentation's top bar (also opened with `/` or `Ctrl`/`Cmd`+`K`) is built with [Pagefind](https://pagefind.app). Pagefind indexes the generated HTML at build time and splits the index into small chunks, so the browser downloads only what a query needs, even with every documentation version in a single index.

* `rake build` and `rake preview` build the index straight after Antora runs, with `build_search_index` in the Rakefile. It writes two indexes, which the dialog merges: pages to `_site/documentation/pagefind/`, and property entries and callouts to `_site/documentation/pagefind-reference/`. The second is bundled into a fixed number of files, since one file per record would add thousands of files per documentation version.
* Pagefind is a yarn dependency pinned in `_search/package.json`. `_search/index.mjs` drives it through its Node API.
* Only pages rendered by `partials/article.hbs` are indexed, because that partial is the only place that sets `data-pagefind-body`. The same element carries each page's version as a Pagefind filter, so results default to the version being read.
* Pagefind's unit is the page, with links to headings, but much of the reference material here sits where no heading reaches. `index.mjs` therefore adds two more kinds of record, found by the markup Asciidoctor renders (the AsciiDoc lives in the main repository and cannot change here):
  * **Entries**: every anchored property, metric, CLI command or schema field, in tables (`<a id="X"></a><a href="#X"><code>name</code></a>`) and in definition lists (MySQL and MariaDB). Listed under "Reference" and linked to the row. When a query looks like an identifier, entries are sorted shortest name first, because Pagefind's relevance ranks an exact name below longer names that repeat its parts.
  * **Callouts**: admonitions, FAQ questions, and titled tables and examples. Shown under their page, ahead of its sections, and linked by id, or by text fragment (`#:~:text=`) when there is no id.
* The dialog is `js/dbz-search.js` and `css/dbz-search.css` in `_antora/supplemental_ui`.

After running Antora by hand as described above, rebuild the index from the `/site` directory. 
This also recreates the numbered and `nightly` copies of the documentation that indexing removes, as `rake build` does:

```
rake search_index
```

## Release process

How the playbooks change for a release (which branches are built, and which versions are labelled stable and devel) is described with the rest of the release steps in [RELEASE_PROCESS.md](./RELEASE_PROCESS.md#the-antora-playbooks).
