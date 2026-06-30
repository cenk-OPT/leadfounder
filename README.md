# 🎯 LeadFounder

A lead-gen and prospecting tool. Describe your ideal customer, pull a list of
enriched, fit-scored leads, and export them to CSV.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS**.

## Features

- 🔎 **Search by niche** — keyword + optional location and industry
- 📊 **Fit scoring** — every lead gets a 0–100 fit score, sorted best-first
- 📇 **Enriched records** — company, domain, contact, title, email, phone, size
- ⬇️ **CSV export** — one click to download the current result set
- 🔌 **Pluggable engine** — ships with a deterministic mock provider; drop in a
  real scraper (e.g. Firecrawl) by implementing `LeadProvider`

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and run a search.

## How it works

| Piece | File |
| --- | --- |
| Types | `src/lib/types.ts` |
| Lead engine + providers | `src/lib/leadEngine.ts` |
| Search API | `src/app/api/search/route.ts` |
| Dashboard UI | `src/app/page.tsx` |

The app works fully offline using a **mock provider** that generates realistic,
deterministic leads from your query — same query, same results.

### Wiring in a real lead source

1. Implement the `search()` method on `FirecrawlProvider` in
   `src/lib/leadEngine.ts` (scrape + enrich → map into `Lead[]`).
2. Set `FIRECRAWL_API_KEY` in `.env.local` (see `.env.example`).
3. Flip `getProvider()` to return the real provider when the key is present.

## Roadmap

- [ ] Real scraping/enrichment provider
- [ ] Persist leads (DB) + editable statuses
- [ ] Saved searches & lists
- [ ] Outreach / email sequences

## License

MIT
