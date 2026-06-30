import { NextResponse } from "next/server";
import { getProvider } from "@/lib/leadEngine";
import type { SearchParams, SearchResponse } from "@/lib/types";

export async function POST(req: Request) {
  let body: SearchParams;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.query || !body.query.trim()) {
    return NextResponse.json({ error: "A search query is required" }, { status: 400 });
  }

  const provider = getProvider();
  const start = Date.now();
  const leads = await provider.search({
    query: body.query.trim(),
    location: body.location?.trim() || undefined,
    industry: body.industry?.trim() || undefined,
    limit: body.limit,
  });

  const res: SearchResponse = {
    leads,
    total: leads.length,
    provider: provider.name,
    tookMs: Date.now() - start,
  };
  return NextResponse.json(res);
}
