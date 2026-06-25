# LaunchGuard AI — Manual QA Checklist

**Version:** Phase 6 (Production Launch Cleanup)
**Branch:** `claude/blissful-bell-o7dijw`
**Last updated:** 2026-06-25

Run this checklist top-to-bottom before any production deployment or after any significant code change.

---

## 1. Local Setup Checks

| # | Check | Pass | Notes |
|---|-------|------|-------|
| 1.1 | `node --version` returns ≥ 18 | ☐ | Next.js 16 requires Node 18+ |
| 1.2 | `npm install` completes without errors | ☐ | |
| 1.3 | `npm run build` exits 0 with no TS/lint errors | ☐ | Must see "✓ Compiled successfully" |
| 1.4 | `npm run typecheck` exits 0 | ☐ | |
| 1.5 | `npm run lint` exits 0 | ☐ | |
| 1.6 | `npm run dev` starts on port 3000 without crashing | ☐ | |
| 1.7 | Homepage loads at `http://localhost:3000` | ☐ | Dark background, gradient hero |
| 1.8 | No console errors on first load | ☐ | Check browser DevTools → Console |

---

## 2. Environment Variable Checks

Reference: `src/lib/config/env.ts`

### 2a. Mock mode (no `.env.local`)

| # | Check | Pass |
|---|-------|------|
| 2.1 | App starts without any `.env.local` | ☐ |
| 2.2 | Nav bar shows "Mock Mode" amber badge | ☐ |
| 2.3 | `GET /api/status` returns `{"github":"mock","search":"mock","domain":"mock","storage":"memory","trademark":"mock","patent":"mock"}` | ☐ |

### 2b. With `.env.local` configured

Required variables:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
SERPER_API_KEY=
GITHUB_TOKEN=
DOMAIN_API_KEY=
```

| # | Check | Pass |
|---|-------|------|
| 2.4 | Nav bar shows "Live" green badge when all keys are set | ☐ |
| 2.5 | `GET /api/status` returns `"live"` for each configured integration | ☐ |
| 2.6 | Missing any single key → that integration shows `"mock"` in status | ☐ |
| 2.7 | App does not crash if a key is malformed (falls back to mock) | ☐ |

---

## 3. Supabase Checks

| # | Check | Pass | Notes |
|---|-------|------|-------|
| 3.1 | `reports` table exists in Supabase with correct schema | ☐ | See README → Supabase Schema |
| 3.2 | `waitlist` table exists with `id`, `email`, `source`, `created_at` | ☐ | See README → Waitlist DB Schema |
| 3.3 | Row-level security is enabled on both tables | ☐ | |
| 3.4 | Run a validation → report appears in Supabase `reports` table | ☐ | Check Supabase Table Editor |
| 3.5 | Submit waitlist email → row appears in `waitlist` table | ☐ | |
| 3.6 | Reload report page after server restart → report still loads from Supabase | ☐ | Verifies Supabase read path |
| 3.7 | With Supabase **not** configured → reports load from memory store | ☐ | Memory store is the fallback |

---

## 4. API Mode Checks

Test `GET /api/status` under each configuration:

| # | Scenario | Expected response |
|---|----------|------------------|
| 4.1 | No API keys | All fields `"mock"`, storage `"memory"` |
| 4.2 | Only `SERPER_API_KEY` set | `search`, `trademark`, `patent` → `"live"`; others → `"mock"` |
| 4.3 | Only `GITHUB_TOKEN` set | `github` → `"live"`; others → `"mock"` |
| 4.4 | Only Supabase keys set | `storage` → `"supabase"`; others → `"mock"` |
| 4.5 | All keys set | All `"live"`, storage `"supabase"` |

Also verify `DataSourceStatus` panel on the homepage reflects the same state as `/api/status`.

---

## 5. Workflow Testing

Test each built-in workflow via the homepage. For each, verify:
- Workflow card selects and scrolls to form
- Correct agents are pre-selected
- Validation runs and redirects to report

| # | Workflow | Agents expected | Pass |
|---|----------|-----------------|------|
| 5.1 | **SaaS Launch** | Brand, Trademark, Domain, SEO, Competitor, Patent, GitHub, Product Hunt, Social Handle, Language Risk | ☐ |
| 5.2 | **Amazon Seller** | Brand, Trademark, Domain, SEO, Competitor, Language Risk | ☐ |
| 5.3 | **Global Brand** | All 11 agents (full audit) | ☐ |
| 5.4 | **Startup Idea** | Competitor, SEO, Brand, Language Risk | ☐ |
| 5.5 | **Mobile App** | Brand, Domain, SEO, Social Handle, GitHub | ☐ |
| 5.6 | **Custom Workflow** | No agents pre-selected; user picks manually | ☐ |

### Form validation

| # | Check | Pass |
|---|-------|------|
| 5.7 | Submit with empty Business Idea → 400 error shown | ☐ |
| 5.8 | Business Idea > 2000 chars → 400 with "2000 characters or fewer" | ☐ |
| 5.9 | Product Name > 80 chars → 400 with "80 characters or fewer" | ☐ |
| 5.10 | Target Audience > 500 chars → 400 with "500 characters or fewer" | ☐ |
| 5.11 | No agents selected → submit button disabled | ☐ |
| 5.12 | Valid input → report page loads with all sections visible | ☐ |

### Report page sections

| # | Section | Check |
|---|---------|-------|
| 5.13 | Decision Box | Visible, shows verdict and confidence % | ☐ |
| 5.14 | Score Card | Score 0–100 with correct colour (green/amber/red) | ☐ |
| 5.15 | Verdict Banner | "Ready to launch" / "Proceed with caution" / "High risk — do not launch" | ☐ |
| 5.16 | Report Metadata | Workflow name, timestamp, live/mock chips per agent | ☐ |
| 5.17 | Key Risks | Colour-coded by severity (high/medium/low) | ☐ |
| 5.18 | Legal Screening | Trademark and patent agents in their own section | ☐ |
| 5.19 | Competitive Landscape | Competitor, SEO, Product Hunt agents | ☐ |
| 5.20 | Brand & Technical Checks | Remaining agents | ☐ |
| 5.21 | Evidence by Agent | Expandable evidence with source links | ☐ |
| 5.22 | Recommended Next Actions | Bulleted list | ☐ |
| 5.23 | Post-report CTA | 4-tile grid (check another / deeper scan / export / custom workflow) | ☐ |
| 5.24 | Appendix | Collapsible, shows all agent result cards | ☐ |
| 5.25 | Legal Notice | Blue disclaimer banner at bottom of every report | ☐ |

---

## 6. Report Export Testing

| # | Check | Pass | Notes |
|---|-------|------|-------|
| 6.1 | **Copy Link** → link is copied to clipboard | ☐ | Paste and verify URL |
| 6.2 | Pasted link loads the same report for another user | ☐ | Open in incognito |
| 6.3 | **Download .md** → file downloads with report content | ☐ | Check sections: Decision Summary, Key Risks, etc. |
| 6.4 | Markdown file includes the legal disclaimer | ☐ | Check last section |
| 6.5 | **Download .json** → valid JSON with full report shape | ☐ | `JSON.parse` should not throw |
| 6.6 | JSON file contains `agentResults`, `risks`, `recommendations` | ☐ | |
| 6.7 | **Print / PDF** → print preview opens | ☐ | Should be light background, no nav, no buttons |
| 6.8 | Print preview shows Appendix open | ☐ | `@media print` forces `<details>` open |
| 6.9 | Print preview hides "print:hidden" elements | ☐ | No export buttons, no CTA tiles |

---

## 7. Rate Limit Testing

Rate limit: 3 reports per IP per day (resets midnight UTC). Server returns `429` on the 4th request.

| # | Check | Pass | Notes |
|---|-------|------|-------|
| 7.1 | Run 3 validations → all succeed | ☐ | |
| 7.2 | 4th validation → `429` response | ☐ | |
| 7.3 | Error message shown: "Daily limit reached. You can run 3 free validations per day." | ☐ | Shown in rose banner on homepage |
| 7.4 | Response includes `X-RateLimit-Limit: 3` header | ☐ | Check Network tab |
| 7.5 | Response includes `X-RateLimit-Remaining: 0` on 4th attempt | ☐ | |
| 7.6 | Rate limit is per-IP, not per-session — incognito window still blocked | ☐ | Same IP = same limit |

> **How to reset for testing:** The rate limit store is in-memory — restart the dev server to clear it.

---

## 8. Waitlist Testing

Endpoint: `POST /api/waitlist`, `GET /api/waitlist`

| # | Check | Pass | Notes |
|---|-------|------|-------|
| 8.1 | Homepage "Join Beta" form visible with email input | ☐ | |
| 8.2 | Submit valid email → success state ("You're on the list!") | ☐ | |
| 8.3 | Submit invalid email → validation error shown inline | ☐ | "Enter a valid email address" |
| 8.4 | Submit same email twice → no duplicate, still succeeds | ☐ | Deduplication in memory |
| 8.5 | `GET /api/waitlist` returns `{"count": N}` | ☐ | Reflects signups since server start |
| 8.6 | `POST /api/waitlist` with no body → 400 error | ☐ | `curl -X POST /api/waitlist` |
| 8.7 | Pricing page "Get notified" form also works | ☐ | |
| 8.8 | Loading spinner shows while request is in-flight | ☐ | |
| 8.9 | Button is disabled during loading | ☐ | |

---

## 9. Analytics Event Testing

All events log to stdout as `[analytics] {...}`. Check server console output.

| # | Event | Trigger | Expected log |
|---|-------|---------|--------------|
| 9.1 | `validation_started` | Submit validation form | `{"event":"validation_started","workflowId":"...","agentCount":N,...}` |
| 9.2 | `validation_completed` | Report returned | `{"event":"validation_completed","score":N,"verdict":"...","durationMs":N,...}` |
| 9.3 | `report_exported` (markdown) | Click `.md` button | `{"event":"report_exported","format":"markdown","reportId":"..."}` |
| 9.4 | `report_exported` (json) | Click `.json` button | `{"event":"report_exported","format":"json","reportId":"..."}` |
| 9.5 | `report_exported` (link) | Click Copy Link | `{"event":"report_exported","format":"link","reportId":"..."}` |
| 9.6 | `report_exported` (print) | Click Print / PDF | `{"event":"report_exported","format":"print","reportId":"..."}` |
| 9.7 | `email_captured` | Successful waitlist signup | `{"event":"email_captured","source":"homepage"}` |
| 9.8 | Client events reach server | Click any export button | `POST /api/analytics 200` in server log |
| 9.9 | Failed analytics POST does not crash UI | Kill `/api/analytics` route temporarily | Export still works silently |

---

## 10. Vercel Deployment Checks

| # | Check | Pass | Notes |
|---|-------|------|-------|
| 10.1 | `npm run build` passes locally before deploy | ☐ | Never deploy a failing build |
| 10.2 | All environment variables set in Vercel dashboard | ☐ | Settings → Environment Variables |
| 10.3 | `NEXT_PUBLIC_*` variables set for both Preview and Production | ☐ | These are inlined at build time |
| 10.4 | After deploy, `GET /api/status` returns correct live/mock flags | ☐ | |
| 10.5 | First validation on deployed URL completes successfully | ☐ | |
| 10.6 | Report page loads at `/report/:id` on deployed URL | ☐ | |
| 10.7 | Sample reports load at `/report/sample-saas-launch`, `/report/sample-amazon-seller`, `/report/sample-global-brand` | ☐ | |
| 10.8 | `/samples` page loads all 3 sample report cards | ☐ | |
| 10.9 | `/pricing` page loads with all 4 plan cards | ☐ | |
| 10.10 | Vercel function timeout not hit (default 10s for Hobby) | ☐ | If using Hobby plan, validation may time out — upgrade to Pro (60s) or enable Fluid Compute |
| 10.11 | No 500 errors in Vercel logs on first load | ☐ | |

> **Vercel timeout note:** The internal validation timeout is 90 seconds, but Vercel Hobby plan limits functions to 10 seconds. Set the plan to Pro (60s) or configure `maxDuration` in `next.config.ts` if needed.

---

## 11. Legal Disclaimer Checks

| # | Check | Pass | Location |
|---|-------|------|----------|
| 11.1 | Global legal disclaimer visible on every generated report | ☐ | Bottom of `/report/:id` — `<LegalNotice>` component |
| 11.2 | Trademark agent results include: "Preliminary screening only — not a legal opinion." | ☐ | Agent result card expanded view |
| 11.3 | Patent agent results include: "Preliminary patent screening only. Not a freedom-to-operate opinion." | ☐ | Agent result card expanded view |
| 11.4 | Legal screening section banner reads: "Preliminary screening only — not legal advice." | ☐ | Blue banner above legal agent cards |
| 11.5 | FAQ page answers legal questions accurately (not legal advice, not a clearance search, not an FTO) | ☐ | `/pricing` and homepage FAQ section |
| 11.6 | "What it does NOT replace" section visible on homepage | ☐ | `<OnboardingCopy>` component |
| 11.7 | Pricing page includes: "Not a substitute for professional legal or business advice." | ☐ | |
| 11.8 | Footer disclaimer present on every page | ☐ | "For informational purposes only. Not legal, financial, or business advice." |
| 11.9 | Markdown export includes legal disclaimer section | ☐ | Check `.md` download — last section |
| 11.10 | No report text uses the word "infringement" | ☐ | Must use "potential conflict" or "possible overlap" |
| 11.11 | No report text says a name is "legally safe" | ☐ | Must use "preliminary screening only" |

---

## 12. Known Limitations

Document these before launch. They are intentional design choices or deferred features, not bugs.

### Data & Accuracy

| Limitation | Details |
|-----------|---------|
| **All results are mock by default** | Without API keys configured, every agent returns deterministic mock data. Reports look real but are not. Mock mode is flagged on every report with a badge. |
| **Trademark screening is not a legal clearance** | Results come from Serper-powered public web searches, not direct USPTO/EUIPO API access. Coverage is limited to what appears in Google. A professional clearance search is always required before filing. |
| **Patent screening is not an FTO opinion** | Same limitation — Serper-powered web search, not Google Patents API. Cannot detect claims in un-indexed or foreign patents. |
| **Domain availability may lag** | Domainr results can be a few hours stale. Always verify on the registrar before purchasing. |
| **Social handle checks are mock** | No direct API integration with X/Twitter, Instagram, or LinkedIn. Results in mock mode are deterministic simulations. |

### Infrastructure

| Limitation | Details |
|-----------|---------|
| **Rate limit is in-memory** | The 3/day IP rate limit resets if the server restarts. On Vercel serverless, each cold start begins a fresh counter. This is intentional for the free beta — a Redis-backed rate limit is the production upgrade path. |
| **Waitlist is in-memory** | Without the Supabase `waitlist` table, email signups are lost on server restart. Set up the table (SQL in README) before collecting real signups. |
| **Reports are in-memory on Hobby plan** | Without Supabase configured, reports cannot survive server restarts. Report links will return 404 after a cold start. |
| **Vercel Hobby function timeout (10s)** | The validation engine can take 30–90s with live APIs. Vercel Hobby limits functions to 10s. Use Pro (60s) or enable Fluid Compute for full validation runs. |
| **Analytics are stdout-only** | `track()` logs JSON to stdout. There is no dashboard. Wire up a log drain (Datadog, Logtail, Axiom) or replace `emit()` in `analytics.ts` with a real provider call. |
| **No authentication** | Reports are public to anyone with the link. There is no user login, report history, or access control. This is intentional for the beta. |

### UX

| Limitation | Details |
|-----------|---------|
| **Validation takes 30–90 seconds** | With live APIs and 11 agents running in parallel, expect 30–90s. There is no streaming progress — the user sees a loading state until the full report is ready. |
| **No email notification on completion** | If the tab is closed during validation, the report is lost (for in-memory storage) or orphaned (Supabase). No webhook or email is sent on completion. |
| **Pricing plans are mock** | All 4 pricing tiers show "coming soon". No payment integration exists. Buttons are disabled. |
| **Custom workflow depth selector is mock** | The `/?depth=deep` and `/?workflow=custom` query params in the CTA tiles are not yet wired to the workflow engine. They route to the homepage without pre-selecting anything. |

---

*This checklist is maintained in `launchguard/QA_CHECKLIST.md`. Update it when new features ship.*
