export type LeadStatus = "new" | "contacted" | "qualified" | "won" | "lost";

export interface Lead {
  id: string;
  company: string;
  domain: string;
  contactName: string;
  title: string;
  email: string;
  phone: string;
  industry: string;
  location: string;
  employees: string;
  /** 0–100 fit score from the enrichment pass */
  score: number;
  source: string;
  status: LeadStatus;
}

export interface SearchParams {
  /** Free-text keyword, e.g. "dental clinic", "saas marketing" */
  query: string;
  location?: string;
  industry?: string;
  /** Max number of leads to return */
  limit?: number;
}

export interface SearchResponse {
  leads: Lead[];
  total: number;
  provider: string;
  tookMs: number;
}
