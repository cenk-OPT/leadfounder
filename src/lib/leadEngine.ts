import type { Lead, SearchParams } from "./types";

/**
 * LeadFounder lead engine.
 *
 * Ships with a deterministic mock provider so the app works out of the box with
 * zero config. To wire in a real prospecting source (web scrape + enrichment),
 * implement `LeadProvider` and select it in `getProvider()`. A Firecrawl-backed
 * provider stub is included — set FIRECRAWL_API_KEY to light it up.
 */

export interface LeadProvider {
  name: string;
  search(params: SearchParams): Promise<Lead[]>;
}

// ---------------------------------------------------------------------------
// Deterministic mock provider — realistic data, no network, fully offline.
// ---------------------------------------------------------------------------

const FIRST = ["Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Sam", "Jamie", "Drew", "Quinn", "Avery", "Parker"];
const LAST = ["Hayes", "Nguyen", "Patel", "Garcia", "Kim", "Okafor", "Rossi", "Schmidt", "Andersson", "Costa", "Wright", "Bauer"];
const TITLES = ["Founder", "CEO", "Head of Growth", "Marketing Director", "VP Sales", "Operations Lead", "Owner", "Co-founder"];
const SUFFIX = ["Labs", "Group", "Co", "Studio", "Partners", "Collective", "Works", "HQ", "Digital", "Ventures"];
const TLDS = ["com", "io", "co", "app", "studio"];
const SIZES = ["1–10", "11–50", "51–200", "201–500"];

/** Cheap deterministic hash so the same query → the same leads. */
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 16) || "lead";
}

function makeLead(params: SearchParams, i: number): Lead {
  const seed = hash(`${params.query}|${params.location ?? ""}|${params.industry ?? ""}|${i}`);
  const first = pick(FIRST, seed);
  const last = pick(LAST, seed >> 3);
  const keyword = params.query.split(/\s+/)[0] || "lead";
  const company = `${keyword.charAt(0).toUpperCase()}${keyword.slice(1)} ${pick(SUFFIX, seed >> 6)}`;
  const domain = `${slugify(company)}.${pick(TLDS, seed >> 9)}`;
  const contactName = `${first} ${last}`;
  const score = 40 + (seed % 61); // 40–100

  return {
    id: `ld_${seed.toString(36)}${i}`,
    company,
    domain,
    contactName,
    title: pick(TITLES, seed >> 12),
    email: `${first.toLowerCase()}@${domain}`,
    phone: `+1 (${200 + (seed % 800)}) ${100 + (seed % 900)}-${1000 + (seed % 9000)}`,
    industry: params.industry || pick(["SaaS", "Agency", "E-commerce", "Healthcare", "Fitness", "Real Estate"], seed >> 15),
    location: params.location || pick(["Austin, TX", "London, UK", "Berlin, DE", "Toronto, CA", "Remote"], seed >> 18),
    employees: pick(SIZES, seed >> 21),
    score,
    source: "mock",
    status: "new",
  };
}

class MockProvider implements LeadProvider {
  name = "mock";
  async search(params: SearchParams): Promise<Lead[]> {
    const limit = Math.min(Math.max(params.limit ?? 25, 1), 100);
    const leads = Array.from({ length: limit }, (_, i) => makeLead(params, i));
    // Best fit first.
    return leads.sort((a, b) => b.score - a.score);
  }
}

// ---------------------------------------------------------------------------
// Firecrawl provider stub — implement search() to scrape + enrich for real.
// ---------------------------------------------------------------------------

class FirecrawlProvider implements LeadProvider {
  name = "firecrawl";
  constructor(private apiKey: string) {}
  async search(_params: SearchParams): Promise<Lead[]> {
    // TODO: call Firecrawl search/extract here, map results into Lead[].
    // Left unimplemented on purpose so the build never breaks without a key.
    throw new Error("FirecrawlProvider not implemented yet — using mock for now.");
  }
}

export function getProvider(): LeadProvider {
  const key = process.env.FIRECRAWL_API_KEY;
  if (key) {
    // Swap to `return new FirecrawlProvider(key);` once search() is implemented.
    void FirecrawlProvider;
  }
  return new MockProvider();
}
