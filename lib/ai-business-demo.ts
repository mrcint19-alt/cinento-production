/** WP-01 — synthetic data only. Real providers must be server-side in WP-02. */
export const locales = ["en", "tr", "fa", "ar"] as const;
export type Locale = typeof locales[number];
export const markets = ["all", "TR", "EU", "GCC"] as const;
export const services = ["all", "production", "coproduction", "talent", "academy", "development", "digital"] as const;
export const organizations = ["all", "studio", "agency", "investor", "education"] as const;
export type Settings = {
  market: typeof markets[number]; service: typeof services[number];
  organization: typeof organizations[number]; language: "all" | Locale;
};
export type Review = "pending" | "approved" | "rejected";
export type Opportunity = {
  id: string; organizationId: string; organizationName: string;
  market: Exclude<Settings["market"], "all">;
  services: Exclude<Settings["service"], "all">[];
  organization: Exclude<Settings["organization"], "all">;
  languages: Locale[];
  source: { kind: "synthetic"; reference: string; observedAt: string };
  review: Review;
  score: number;
  matched: ("market" | "service" | "organization" | "language")[];
};
type RecordSeed = Omit<Opportunity, "review" | "score" | "matched">;
export interface OpportunityProvider {
  readonly kind: "synthetic";
  search(settings: Settings): Promise<Opportunity[]>;
}
export const defaultSettings: Settings = {market:"all",service:"all",organization:"all",language:"all"};
const seeds: RecordSeed[] = [
  {id:"demo-01",organizationId:"synthetic-org-01",organizationName:"Demo Studio 01",market:"TR",services:["production","coproduction","development"],organization:"studio",languages:["tr","en"],source:{kind:"synthetic",reference:"DEMO-FIXTURE-01",observedAt:"2026-12-27"}},
  {id:"demo-02",organizationId:"synthetic-org-02",organizationName:"Demo Agency 02",market:"EU",services:["production","talent","digital"],organization:"agency",languages:["en"],source:{kind:"synthetic",reference:"DEMO-FIXTURE-02",observedAt:"2026-12-27"}},
  {id:"demo-03",organizationId:"synthetic-org-03",organizationName:"Demo Investor 03",market:"GCC",services:["coproduction","production"],organization:"investor",languages:["ar","en"],source:{kind:"synthetic",reference:"DEMO-FIXTURE-03",observedAt:"2026-12-27"}},
  {id:"demo-04",organizationId:"synthetic-org-04",organizationName:"Demo Academy 04",market:"TR",services:["academy","talent"],organization:"education",languages:["tr","fa","en"],source:{kind:"synthetic",reference:"DEMO-FIXTURE-04",observedAt:"2026-12-27"}},
  {id:"demo-05",organizationId:"synthetic-org-05",organizationName:"Demo Studio 05",market:"GCC",services:["digital","development"],organization:"studio",languages:["ar","en"],source:{kind:"synthetic",reference:"DEMO-FIXTURE-05",observedAt:"2026-12-27"}},
];
export function validSettings(s: Settings): boolean {
  return markets.includes(s.market) && services.includes(s.service) &&
    organizations.includes(s.organization) && (s.language === "all" || locales.includes(s.language));
}
export const demoProvider: OpportunityProvider = {
  kind:"synthetic",
  async search(s) {
    if (!validSettings(s)) throw new Error("INVALID_SETTINGS");
    return seeds.filter(r =>
      (s.market === "all" || r.market === s.market) &&
      (s.service === "all" || r.services.includes(s.service)) &&
      (s.organization === "all" || r.organization === s.organization) &&
      (s.language === "all" || r.languages.includes(s.language))
    ).map(r => {
      const matched = (["market","service","organization","language"] as const).filter(key => s[key] !== "all");
      // A test filter-match score, not a probability or AI prediction.
      return {...r, services:[...r.services],languages:[...r.languages],source:{...r.source},
        review:"pending",matched,score:matched.length*25};
    });
  },
};
/** Keep decisions and deduplicate by organization ID (one fixture opportunity per organization). */
export function mergeResults(previous: Opportunity[], incoming: Opportunity[]): Opportunity[] {
  const records = new Map(previous.map(r => [r.organizationId,r]));
  for (const r of incoming) {
    const existing = records.get(r.organizationId);
    records.set(r.organizationId,{...r,review:existing?.review ?? "pending"});
  }
  return [...records.values()];
}
export function reviewOpportunity(records: Opportunity[], id: string, review: Review): Opportunity[] {
  return records.map(r => r.id === id ? {...r,review} : r);
}
