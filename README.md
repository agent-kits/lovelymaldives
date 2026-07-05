# LovelyMaldives — data-driven MVP (v1 engine)

The static UI is now generated from **one dataset + one scoring engine**. Edit the data,
run the build, and all 143 pages, both directories, the ranking table, every atoll page,
the JSON-LD, the sitemap and `/data.json` regenerate. No page is hand-maintained.

## Run it
```bash
node build.mjs          # writes everything to /dist
npx serve dist          # or any static server; open the folder
```
No dependencies, no framework, no build tooling. Plain Node ≥18 (ESM).

## What's in the box
```
data/
  atolls.mjs         15 real atolls + facts (marine life, access, biosphere)
  resorts.mjs        60 real resorts + attribute flags
  guesthouses.mjs    60 real guesthouse islands + attribute flags
lib/
  ranking.mjs        the scoring rubric + weights (the core asset)
  schema.mjs         JSON-LD builders (Resort, ItemList, FAQ, Breadcrumb, Org)
  prose.mjs          auto-generates factual descriptions from attributes
  templates.mjs      shared shell, nav, footer, cards, ring gauges
build.mjs            the generator
css/ js/             design system (unchanged) + filter/search + score styles
dist/                the generated site (deploy this)
```

## How ranking works (the moat, not the pages)
Each property is scored 0–10 in six categories, computed **from attributes** —
reef quality, transfer type, villa mix, atoll marine life, category tier — then
weighted into one overall. Same rubric for every property, so ranks are
comparable and reproducible. Change `reef:"good"` → `"excellent"` on a property,
rebuild, and it climbs. Weights live at the top of `lib/ranking.mjs`.

Resorts and guesthouse islands are scored on different category sets and ranked
in separate lists, because they answer different questions.

## Updating rankings ("auto-populates")
1. Edit an attribute in `data/*.mjs` (or add a property to the array).
2. `node build.mjs`.
3. Deploy `/dist`. Ranks, tiers, tables, schema and `data.json` all recompute.

To make it truly *auto-update* later, point the data files at a real feed
(Cloudflare KV, a CMS, or a rates API) — the engine doesn't care where the
attributes come from, only their shape.

## SEO / AEO / GEO layer (already wired)
- Clean folder-index URLs (`/resorts/soneva-jani/`), canonical, OG/Twitter tags.
- JSON-LD on every page: `Resort`/`LodgingBusiness`, `ItemList` (rankings),
  `FAQPage`, `BreadcrumbList`, `Organization`.
- `sitemap.xml` (143 URLs), `robots.txt`.
- `llms.txt` + machine-readable `/data.json` — so answer engines (ChatGPT,
  Perplexity, Google AI) can cite your rankings directly. This is your AEO/GEO edge.
- FAQ answer-blocks phrased as direct answers to real queries.

## ⚠️ Data-integrity note — read before going live
Property **names, atolls and attributes are real**. But:
- **Prices are shown as bands** (Ultra-luxury / Value…), not fake nightly rates.
  Never publish invented exact rates on real hotels — it's a trust and legal risk
  and it's what buries travel sites under Google's helpful-content system.
- **Scores are editorial and methodology-based**, clearly labelled as such. They are
  not guest-review aggregates. Say so (the About page and footer already do).
- **Verify before publishing**: villa counts, transfer times, current operating
  status per property. Some attribute flags are best-effort from general knowledge.
- Photos are `picsum.photos` placeholders keyed by slug — swap for licensed/real.

The honest version of "biggest and most authoritative" is *most verifiable*, not
most entries. 120 real, transparently-scored entries beats 500 fabricated ones.
