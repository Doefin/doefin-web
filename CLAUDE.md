# doefin-web

The public site at **doefin.com** — research, open mining data, tools and documentation.
Separate from the trading application, which lives at `app.doefin.com` in
`../doefin-frontend`.

Glossary, V3 Blog/Academy topics and articles, and V3 Docs read published content
from Sanity (`yzvr33lo/production`) on the server. Other content remains typed
data in `content/`; data-service
status and illustrative figures retain their existing boundaries. See
[`docs/sanity-glossary.md`](docs/sanity-glossary.md) for Studio, safe migration and
runtime validation instructions. See `docs/sanity-editorial.md` and
`docs/sanity-docs.md` for the subsequent scoped migrations.

```
npm run dev          # local
npm run build        # production build
npm run typecheck    # tsc --noEmit
npm run check:crawlable -- --base=http://127.0.0.1:3039 # against a running site; includes CMS routes
npm run check:seo -- --base=http://127.0.0.1:3039 # after build + start; titles, canonicals, h1s, schema
npm run check:tools       # tool microcopy: hints match sliders, presets reachable, length caps
npm run check:brand       # brand guard: copy you added + the vendored brand untouched (see Brand)
npm run checks:static     # every content and contract check; no build needed
npm run checks:site -- --base=http://127.0.0.1:3039   # after build + start: SEO, dates, orphans, routes, wording
npm run checks:runtime    # after build: fixture servers for docs, editorial, glossary and guides
```

CI (`.github/workflows/site-checks.yml`) runs all three groups and the type checks on every
pull request; `brand.yml` runs the brand guard. A check that fails is fixed or retired in the
same change, never skipped: a red check that everyone ignores guards nothing.

## Search and AI visibility

This site exists to be cited, so those rules are not decoration. Four skills carry
them, in `.claude/skills/`:

| Skill | Covers |
|---|---|
| `seo-onpage` | Titles, descriptions, headings, internal linking, content shape |
| `seo-technical` | Rendering, crawlability, sitemap, canonicals, performance |
| `aeo-geo` | Getting cited by ChatGPT, Claude and Perplexity — and the off-domain half |
| `schema-markup` | Which structured data goes on which page, and why not more |

Run the `seo-audit` agent before a deploy, or after adding several pages.

External tools — which to set up, which to skip, and in what order:
[`docs/seo-tooling.md`](docs/seo-tooling.md).

---

## The rule everything else serves

**Every number a visitor can see must also be in the HTML as text, with its date and
units.** A figure that only appears after JavaScript runs is invisible to search
engines and AI assistants, which is the entire point of this site.

Charts are enhancement. A chart without an accompanying table or text figure is a bug.

## Three things that must never regress

1. **`app/layout.tsx` is a server component.** Never add `"use client"` to it. That is
   exactly what makes the trading app return an empty body to every crawler, and it
   also makes `export const metadata` impossible on every page beneath it.
2. **Every page exports metadata through `seo()` in `lib/seo.ts`**, so nothing ships
   without a canonical URL.
3. **`npm run check:crawlable -- --base=<running-site-url>` passes.** Run it after every build and start. It is the guard
   the trading app did not have.

## Tools and their guides

Each calculator is published twice, and the split is deliberate.

- **`/tools/<slug>`** — the calculator, plus only the help that fits around it:
  a short blurb, "use this if / not this if", three or four steps, a collapsed hint
  under each slider, a live sentence that reads the current numbers, and preset
  buttons that move every slider at once. That copy lives in `content/tool-micro.ts`
  and is **length-capped** — `npm run check:tools` fails the build when it creeps.
- **`/academy/guides/<slug>`** — the long version, as an article with real headings:
  every setting, where to find your own figure, a worked example, mistakes and limits.
  That content lives in `content/tool-guides.ts`.

The two link to each other in both directions. Put new explanation in the guide, not
on the tool page — the tool page lost 4,000 words for a reason, and `check:tools` is
what stops them coming back.

Hints render inside `<details>`, so the text is in the served HTML for crawlers while
staying collapsed for readers. Never swap that for conditional rendering on state.

## Content

All reads go through `content/index.ts`. **Nothing else touches the content files
directly**; the async published CMS readers and retained local categories share
that access boundary.

Glossary edits and new terms belong in the standalone `studio/` package. Its
published slugs are permanent; unpublishing does not permit renaming.
`content/glossary.ts` is the initial migration seed, never a runtime fallback.
`content/v3-editorial.ts` and `content/v3-docs.ts` are migration seeds, not runtime
fallbacks. Other categories still use typed arrays in `content/`. Types are in
`content/types.ts`.

**One exception, and only this one.** The three calculators in `components/tools/` are
client components. Importing the `@/content` barrel from a client component pulls every
article, report and glossary term — about 96 KB — into the browser bundle to reach one
16 KB module, so they import `@/content/tool-micro` directly. That data is statically
bundled either way, so it is not what a CMS swap touches. Server code has no such
excuse: read through `@/content`.

- **Glossary short definitions are the product.** Under 160 characters, factual, no
  product language. They are what assistants quote.
- **Sources carry a confidence label** — `measured`, `single-source` or `judgement` —
  and it renders on the page. Keep the distinction honest.

## Brand

The company brand lives in `vendor/doefin-brand/`, a pinned copy of
github.com/Doefin/doefin-brand. Its rules apply to every word and every screen on
this site, and are loaded here (paths inside it are relative to `vendor/doefin-brand/`):

@vendor/doefin-brand/AGENTS.md

- **Run `npm run check:brand` before you finish any change that touches copy.** It
  fails on generated-sounding phrasing in the lines you added, and on any hand edit
  to `vendor/doefin-brand/`. After a build, `-- --base=http://127.0.0.1:3039` checks
  every page, Sanity content included.
- **Write and edit copy with the voice agents.** `doefin-voice-writer` drafts new copy and
  `doefin-voice-editor` reviews or rewrites existing copy, both from the CEO's own model
  (`vendor/doefin-brand/brand/matteo/`). When Matteo edits or comments on copy, run
  `doefin-voice-learner`: it records the edit in the brand repository.
- **Never edit `vendor/doefin-brand/` by hand.** Change the brand repository, then
  `npm run brand:sync -- <tag>`. Why it is vendored and how to update it:
  [`docs/brand.md`](docs/brand.md).
- Site tokens live in `tailwind.config.ts` (`ink`, `brand`, `subtle`…). The brand's
  tokens are also available as `df-*` classes and `--df-*` variables, and
  `docs/brand.md` maps one to the other. **Never write an arbitrary hex value in a
  component** — add a token instead. Site reference: `.claude/skills/brand/SKILL.md`.
- Typeface is **Manrope**, loaded via `next/font`.
- On dark grounds use the white wordmark; on light grounds the ink one, from
  `vendor/doefin-brand/assets/logos/`. Never recolour or redraw it.
- Panels use `rounded-panel` (22px); headers use `rounded-header` (30px).

## Dates

Every dated page uses one model, in `lib/content-dates.ts`:
- **`publishedAt`** is the day a piece first became public on doefin.com. Studio stamps it on a document's first publish. Content that existed before cutover gets the cutover day from `scripts/stamp-publish-dates.mjs`.
- **`updatedAt`** is the last substantive change. Studio's "Publish as update" stamps it; a normal publish never moves it.
- **`reviewedAt`** is shown to readers but is never a change. It does not feed `dateModified`, Open Graph or the sitemap.

The visible dates (`components/content/PageDates.tsx`), the JSON-LD, Open Graph and the sitemap all read these through that one file. Never write a date into a page by hand, and never copy a review date into `publishedAt`. `npm run check:dates -- --base=<running site>` fails when they disagree.

## People and bylines

Each person has one page, `/team/<slug>`, which is also their author page. The rules are in `content/team-contract.ts`: a page and every link to it exist only once the person chose to be listed and has a real photo on this site, a job title, an approved short bio and at least one public profile URL. Until then their name appears without a link.
- Put a person's name on a piece only if they wrote it (`author`) or checked it (`reviewedBy`). Never invent an author or a reviewer. Automated data stays under Doefin Research.
- Bylines use `components/content/Byline.tsx`, and the review line uses `PageDates` with its `reviewer`.
- A person's JSON-LD `@id` is `https://doefin.com/team/<slug>#person` everywhere, including the Organization's `founder`.

## Topics and internal links

- **Topic hubs** at `/topics/<slug>` gather every page on one subject. Hub copy and the hub of each page that has no Sanity topics (docs, guides, tools, data, research, audience pages) live in `content/topic-hubs.ts`. **When you add a page, give it a hub there**, or it will be missing from its hub and get no "Topic:" link.
- **Related links** come from `content/graph.ts`: shared glossary terms and topics, normalised, at most one link of each kind, never padded. Use `<RelatedLinks href=… />` at the end of a page instead of hand-written link lists.
- Glossary terms are linked at their first mention in each section by `AutoLinkedProse`.

## What each section is for

Each section has one job. Put content where its job is, and nowhere else.

| Section | For | Its one job | Never on it |
|---|---|---|---|
| Home | Professionals new to Doefin | What Doefin is, one proof, the route onward | Detail that has a home elsewhere |
| Product (`/product`, `/markets`) | People evaluating the product | How a market works, settlement, the open markets. The only place market prices appear | Persona pitches |
| Who it is for (`/for/*`) | One persona each | Their problem, the mechanism, one widget, links onward | Tools and long explanation |
| Tools, with guides and examples | Operators running their own numbers | Calculator, guide and worked example, linked both ways | Long help on the tool page |
| Data (`/data`) | Researchers, analysts, journalists, developers | The open datasets: what each is, its fields, method, citation and current values | Market prices, product calls to action, persona links, teaching essays |
| Methodology (`/methodology`) | Anyone checking a number | How each published number is computed, versioned | Generic advice |
| Research (switched off for launch) | Readers and citers | Doefin's own analysis of real data, naming the dataset release it used | Synthetic data, promotion |
| Academy and Learn | Learners | Concept lessons and tool guides; `/learn` indexes them | Product mechanics |
| Blog | Followers | Dated commentary by a named author | Unsigned pieces |
| Docs | People using or evaluating the app | Product documentation: mechanics, terms, risks, how-to | Mining concepts |
| Glossary | Everyone, and assistants | Mining and network terms, short and factual | Product vocabulary (that goes in `/docs/key-terms`) |
| Topics | Browsers | One hub per subject across all types | Content of its own |

## Launch scope

`lib/launch-scope.ts` lists what is switched off for launch: the research section, the forecast
pages and a few others. Each returns 404 and drops out of every list (menu, topic hubs, related
links, indexes, sitemap, feed, `llms.txt`), while its Sanity document and code stay. To bring a
page back, remove its line. `npm run check:launch-scope` fails when a live page links to one.

**Doefin publishes no forecast of its own.** The only estimate is the next-adjustment formula,
described on `/methodology/next-adjustment-estimate` exactly as the backend computes it. Never
write that Doefin publishes forecasts, an index, a scoreboard or a forecast archive; the same
check fails on that wording.

## Open datasets

`/data` publishes the open datasets of Doefin Research. Their files live in the public
repository [Doefin/bitcoin-mining-data](https://github.com/Doefin/bitcoin-mining-data),
rebuilt every day from the Bitcoin peer-to-peer network. **Never build them from, or
cross-check them against, Doefin's backend.**

- The site reads the published files through `lib/server/datasets.ts`, cached for an hour.
  Every environment reads the same public files; this is not cross-environment wiring.
- **The repository's `datapackage.json` is the only source of the datasets' metadata**:
  titles, field definitions, licence and DOI. Pages read it; never restate it in code.
  To change it, change the repository and run its `scripts/build_metadata.py`.
- The `Dataset` JSON-LD is the repository's generated `dist/schema-org/*.jsonld`. The site
  adds only its own identifiers and references, and `dateModified` from the files' manifest
  (`DatasetJsonLd` in `components/v3/data/DatasetParts.tsx`). It changes no other value.
- **The DOI and the Wikidata item describe the whole package**, which `/data` carries as one
  `Dataset` inside its `DataCatalog`. Each table page's `Dataset` names it with `isPartOf`.
  Never give a table the package's DOI as its own identifier.
- Dataset pages, `/data` and period pages carry FAIR Signposting links in the head
  (`SignpostLinks`): `cite-as` the DOI, `license`, `describedby` the datapackage and `item` for
  each file. Reference managers and crawlers read them.
- Each difficulty period has a dated, permanent page, `/data/difficulty/epoch/<n>`, built
  from its row. Complete periods never change.
- The licence sentence is the one approved for the repository README. Change it there first.
- `npm run checks:site` includes `check-datasets`, which holds the pages to the files.

## Live data, never placeholders

Live figures, such as the next-adjustment estimate and the open markets, come from the
Doefin data API (`lib/bitcoin-analytics.ts`, `lib/server/landing-history.ts`,
`lib/server/public-market-snapshot.ts`) and show the block they were read at. History on
the data pages comes from the open datasets above; the homepage and audience pages still read
`landing-history.ts` until they move to them. When a source falls behind (`difficultyFreshness`), the page says
**Data delayed** and shows no substitute values. Never put a made-up number on a page;
labelled worked examples and calculator presets are the only exceptions. Each environment reads only its own API (`lib/environment.ts`).

**Calculators** (`/tools/*`) start from live readings: difficulty and block from the data API,
the average fee per block from the data API (`getAverageFee`), and the BTC/USD price. The price
is **the one live figure read from outside the data API**: the data API has none, so
`lib/server/btc-price.ts` reads mempool.space's public price endpoint on the server, cached for
five minutes, and the page names the source and the time. When a reading is missing, that input
starts from its labelled sample (127.48T at block 978,671, a sample fee, a sample price); the
note under the input says so. The audience-page widgets are stricter: no live difficulty means
**Data delayed** and no figures. Every calculator takes the block subsidy from the block height
(`subsidyOverBlocks` in `lib/difficulty-impact.ts`), never a fixed 3.125 BTC.
`npm run checks:static` includes `check-calculator-maths`, which holds every tool to an
independent block-by-block reference, with one case per tool that crosses a halving.

## What this project deliberately does not have

Sanity is integrated for glossary, V3 topics/articles and Docs, with existing project roles and an
optional server-only draft preview that remains disabled without credentials.
Do not add other CMS migrations, databases, end-user authentication, email capture
or analytics backends speculatively.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
