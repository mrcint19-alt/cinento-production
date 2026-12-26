# CINENTO-WEB-AI-001 / WP-01 — synthetic sandbox
Version 0.1.0-alpha.1

This additive patch introduces AI Business Center through the current dashboard.
The new page uses the existing black/gold visual language. It is available on
authenticated Preview routes in EN/TR/FA/AR; FA and AR use RTL. The existing
Preview no-write policy and authentication configuration are not relaxed.
Production does not show the card or serve the new route.

## Demo behavior
Select market, service, organization type and target language; run local fixture
search; examine source reference, fixture date, selected filter matches and review
status; approve, reject or reopen a sample opportunity. Repeated searches merge
by synthetic organization ID and preserve session review decisions. The score is
a deterministic filter-match score, NOT an AI probability. All sample organizations
and sources are fictional. No live search, network provider, email, CRM API,
database, storage, credentials or background job are used. State resets on reload
or language navigation; no real customer data may be entered in this sandbox.
The contract is synthetic-only; WP-02 requires a separate server-side real-provider
contract and validation rather than inserting real data into this client module.

## Local development
Explicitly opt in using CINENTO_AI_DEMO_LOCAL=1 in local Next.js development.
Open /en/dashboard/ai-business (also tr, fa, ar). In Preview, use the existing
authenticated preview session. Without its established configuration the endpoint
fails closed. Production returns 404.

## Verification
- Node 24: `node --test tests/ai-business-demo.test.mjs`: six passing tests.
- Next 16.2.3 / React 19.2.4: TypeScript and webpack build pass in isolated
  integration harness containing the changed files, existing preview auth source,
  synthetic snapshot JSON and a minimal root layout.
- Harness HTTP checks: local opt-in route 200 in all four languages, RTL output in
  FA and AR; production 404; preview without auth configuration 503 for all
  languages, POST blocked 403.
- Full repository clone unavailable due to TLS certificate verification error;
  full repository regression/build, authenticated deployed preview, browser
  interaction and visual QA remain pending. No TLS verification bypass.
- No production release authorized by this patch.

## 0.1.0-alpha.2 — independent synthetic showcase
The new branch has no dedicated preview administrator authentication variables.
Rather than relaxing the private dashboard, /{en,tr,fa,ar}/ai-business-demo is
read-only from the server perspective and available only in Preview, for link
review of fictional records. It contains no dashboard navigation, live sources,
user records, credentials, CRM or write endpoints. Existing protected routes
remain unchanged. The showcase must remain synthetic-only (WP-02 must use a
separate protected component and provider path). Preview deployments may be
accessible to anyone with their URL; no real data is allowed here.
