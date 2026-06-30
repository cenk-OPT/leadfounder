"use client";

import { useMemo, useState } from "react";
import type { Lead, LeadStatus, SearchResponse } from "@/lib/types";

const STATUS_STYLES: Record<LeadStatus, string> = {
  new: "bg-slate-100 text-slate-700",
  contacted: "bg-blue-100 text-blue-700",
  qualified: "bg-amber-100 text-amber-700",
  won: "bg-green-100 text-green-700",
  lost: "bg-red-100 text-red-700",
};

function scoreColor(score: number): string {
  if (score >= 80) return "text-green-600";
  if (score >= 60) return "text-amber-600";
  return "text-slate-500";
}

function toCsv(leads: Lead[]): string {
  const headers = ["Company", "Domain", "Contact", "Title", "Email", "Phone", "Industry", "Location", "Employees", "Score", "Status"];
  const rows = leads.map((l) =>
    [l.company, l.domain, l.contactName, l.title, l.email, l.phone, l.industry, l.location, l.employees, l.score, l.status]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const [industry, setIndustry] = useState("");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<{ provider: string; tookMs: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const avgScore = useMemo(
    () => (leads.length ? Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length) : 0),
    [leads]
  );

  async function runSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, location, industry, limit: 25 }),
      });
      const data = (await res.json()) as SearchResponse & { error?: string };
      if (!res.ok) throw new Error(data.error || "Search failed");
      setLeads(data.leads);
      setMeta({ provider: data.provider, tookMs: data.tookMs });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLeads([]);
      setMeta(null);
    } finally {
      setLoading(false);
    }
  }

  function exportCsv() {
    if (!leads.length) return;
    const blob = new Blob([toCsv(leads)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leadfounder-${query.trim().replace(/\s+/g, "-").toLowerCase() || "leads"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-12">
      <header className="mb-10">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🎯</span>
          <h1 className="text-2xl font-bold tracking-tight">LeadFounder</h1>
        </div>
        <p className="mt-2 text-slate-600">
          Describe your ideal customer and pull a list of enriched, fit-scored leads. Export to CSV when you&apos;re ready.
        </p>
      </header>

      <form onSubmit={runSearch} className="grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-[2fr_1fr_1fr_auto]">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Niche or keyword — e.g. 'dental clinics'"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
        />
        <input
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Location (optional)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
        />
        <input
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          placeholder="Industry (optional)"
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-40"
        >
          {loading ? "Searching…" : "Find leads"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {leads.length > 0 && (
        <>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-6 text-sm text-slate-600">
              <span><strong className="text-slate-900">{leads.length}</strong> leads</span>
              <span>Avg. fit <strong className="text-slate-900">{avgScore}</strong></span>
              {meta && <span className="text-slate-400">{meta.provider} · {meta.tookMs}ms</span>}
            </div>
            <button
              onClick={exportCsv}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Export CSV
            </button>
          </div>

          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Company</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  <th className="px-4 py-3 font-medium">Size</th>
                  <th className="px-4 py-3 font-medium">Fit</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{l.company}</div>
                      <div className="text-xs text-slate-400">{l.domain}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-slate-900">{l.contactName}</div>
                      <div className="text-xs text-slate-400">{l.title}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{l.email}</td>
                    <td className="px-4 py-3 text-slate-600">{l.location}</td>
                    <td className="px-4 py-3 text-slate-600">{l.employees}</td>
                    <td className={`px-4 py-3 font-semibold ${scoreColor(l.score)}`}>{l.score}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[l.status]}`}>
                        {l.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!leads.length && !loading && (
        <div className="mt-16 text-center text-slate-400">
          <p className="text-sm">Run a search to see leads here.</p>
        </div>
      )}
    </main>
  );
}
