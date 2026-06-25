# LaunchGuard AI — Validate Before You Build

An AI-powered business validation platform that runs modular due-diligence agents on your startup idea. Get a comprehensive report covering brand, trademarks, domains, competitors, SEO, patents, GitHub landscape, Product Hunt presence, social handles, and language risk — in under 2 minutes.

---

## Mock Mode (Zero Config)

LaunchGuard runs fully without any API keys. All agents gracefully fall back to realistic mock data. You will see a **Mock Mode** badge in the nav and on each report.

To go live, configure the env vars below — each integration upgrades independently.

---

## Local Development

```bash
cd launchguard
npm install
cp .env.example .env.local   # edit with your keys (or leave blank for mock mode)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in the values you have. Every variable is optional — missing keys fall back to mock data automatically.

### Supabase (report persistence)

Without Supabase, reports are stored in-memory and lost on server restart. For production, set up a Supabase project:

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Project Settings → API** and copy your URL and keys
3. Run the schema below in the **SQL Editor**

```sql
create table if not exists reports (
  id text primary key,
  workflow_id text,
  workflow_name text,
  product_name text,
  business_idea text,
  target_market text,
  target_audience text,
  selected_agent_ids text[],
  overall_score integer,
  verdict text,
  executive_summary text,
  recommendations text[],
  next_actions text[],
  disclaimer text,
  raw_data jsonb,
  completed_at timestamptz,
  created_at timestamptz default now()
);

alter table reports enable row level security;
-- Service role key bypasses RLS, so no policies needed for server-side writes.
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Serper (Google Search + Product Hunt agents)

Powers the **Google Search Agent** and **Product Hunt Agent** with real search results.

Get a key at [serper.dev](https://serper.dev) — free tier includes 2,500 queries/month.

```env
SERPER_API_KEY=your-serper-key
```

### GitHub Token (GitHub Agent)

The GitHub Agent works **without a token** at 60 req/hour. Add a token to raise the limit to 5,000 req/hour:

1. Go to [github.com/settings/tokens](https://github.com/settings/tokens)
2. Create a fine-grained token with no scopes (read-only public data is sufficient)

```env
GITHUB_TOKEN=github_pat_...
```

### Domain Availability (Domain Agent)

Real domain checks via [Domainr on RapidAPI](https://rapidapi.com/domainr/api/domainr). Without this key, domain availability is simulated.

```env
DOMAIN_API_KEY=your-rapidapi-key
```

---

## Reports

### How Reports Work

After you submit a validation, LaunchGuard runs all selected agents in parallel and assembles a structured due-diligence report. The report is immediately accessible at `/report/[id]`.

Each report includes:

- **Decision Summary** — Verdict, confidence score, biggest blocker, and recommended next step
- **Executive Summary** — AI-generated narrative based on all agent results
- **Key Risks** — Ranked by severity (high / medium / low), sourced from all agents
- **Legal Screening** — Trademark and patent preliminary screening with legal disclaimer
- **Competitive Landscape** — Search, competitor, SEO, and Product Hunt results
- **Brand & Technical Checks** — Domain, social handles, GitHub, language risk
- **Evidence by Agent** — All search results grouped by relevance (high / medium / other)
- **Recommended Next Actions** — Workflow-specific action checklist

### Report Persistence

| Mode | Behavior |
|---|---|
| **No Supabase** | Reports stored in-memory; lost when the server restarts |
| **With Supabase** | Reports persisted to database; survive restarts; accessible by ID |

The in-memory store uses a `global.__reportStore` singleton that survives Next.js hot-reloads during development.

### Sharing Reports

Every report has a unique URL at `/report/[id]`. A **Copy Link** button is available in the report header.

> **Privacy:** Anyone with the report URL can view the report. Do not share reports containing sensitive business ideas with untrusted parties.

### Exporting Reports

Three export formats are available from the report header:

| Format | Description |
|---|---|
| **.md** | Full structured Markdown document with all sections, evidence, and links |
| **.json** | Complete raw JSON of the `ValidationReport` object — useful for programmatic processing |
| **Print / PDF** | Browser print dialog with print-optimized styles; save as PDF using "Save as PDF" in the print dialog |

The Markdown export includes all sections: decision summary, executive summary, key risks, legal screening, competitive landscape, evidence by agent, recommendations, and a full agent appendix.

### Data Source Mode

Each report shows one of three data modes:

| Mode | Meaning |
|---|---|
| **Fully Live** | All agents used real API data |
| **Partial Live** | Some agents used live data, others fell back to mock |
| **Mock Mode** | All agents used realistic demo data (no API keys configured) |

---

## Vercel Deployment

1. Push this repository to GitHub
2. Import it in [vercel.com/new](https://vercel.com/new)
3. Set **Root Directory** to `launchguard`
4. Add your environment variables under **Project Settings → Environment Variables**
5. Deploy

The app runs in **Mock Mode** on Vercel until you configure the env vars. The build always succeeds — mock fallback is always active.

### Environment variable summary

| Variable | Powers | Without it |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Report persistence | In-memory only (lost on restart) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Report persistence | In-memory only |
| `SUPABASE_SERVICE_ROLE_KEY` | Report persistence | In-memory only |
| `SERPER_API_KEY` | Google Search + Product Hunt agents | Mock search data |
| `GITHUB_TOKEN` | Higher GitHub rate limit | 60 req/hr unauthenticated (still works) |
| `DOMAIN_API_KEY` | Real domain availability checks | Mock domain data |

---

## Architecture

```
src/
├── app/
│   ├── page.tsx                  # Home — workflow selector + validation form
│   ├── report/[id]/page.tsx      # Report view
│   └── api/
│       ├── validate/route.ts     # POST — run validation, return report
│       ├── reports/[id]/route.ts # GET — fetch report by ID
│       └── status/route.ts       # GET — API integration status (live vs mock)
├── components/
│   ├── layout/nav.tsx
│   ├── workflow/                 # WorkflowCard, ValidationForm, AgentSelector
│   └── report/                   # ScoreCard, VerdictBanner, AgentResultCard,
│                                 # DecisionBox, ReportMetadata, EvidenceGroup,
│                                 # ExportButtons, LegalNotice, etc.
└── lib/
    ├── agents/                   # One file per agent — all implement AgentDefinition
    ├── config/env.ts             # Central env config + apiMode flags
    ├── engine/                   # report-generator.ts + scoring.ts
    ├── integrations/             # serper.ts, github-api.ts, supabase.ts, domain-checker.ts
    ├── export/markdown.ts        # Re-export shim (backwards compat)
    ├── export/report-markdown.ts # Full Markdown report generator
    ├── export/report-json.ts     # JSON export helper
    ├── report-store.ts           # Supabase + in-memory dual-write store
    └── workflows/index.ts        # Workflow definitions
```

### Adding a new agent

1. Create `src/lib/agents/my-agent.ts` implementing `AgentDefinition`
2. Register it in `src/lib/agents/index.ts`
3. Add it to a workflow in `src/lib/workflows/index.ts`

Every agent must:
- Return `isMock: true` when using mock data, `isMock: false` when using real API data
- Never throw — use try/catch and fall back to mock if an API call fails
- Set `executionStatus: "success"` on the returned result

---

## Waitlist Database Schema

If you want to persist waitlist signups in Supabase, run this SQL in your Supabase SQL Editor:

```sql
create table if not exists waitlist (
  id          uuid primary key default gen_random_uuid(),
  email       text not null unique,
  source      text,
  created_at  timestamptz not null default now()
);

-- RLS: only service role can read
alter table waitlist enable row level security;
create policy "service role only" on waitlist
  for all using (auth.role() = 'service_role');
```

> Until this table exists, signups are stored in the server's in-memory store (lost on restart).

---

## Production Checklist

Before going live, verify the following:

### API & Security
- [ ] All environment variables set in Vercel (Supabase, Serper, GitHub Token, Domain API)
- [ ] `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` set for client-side checks
- [ ] Rate limiting active — `/api/validate` returns 429 after 3/day per IP
- [ ] Zod validation active — all API inputs validated with field-level errors
- [ ] Agent timeout set to 20s per agent, request timeout 90s

### Database
- [ ] Supabase `reports` table created (SQL in README)
- [ ] Supabase `waitlist` table created (SQL above)
- [ ] Row-level security enabled on both tables

### Monitoring
- [ ] Analytics events flowing — check Vercel logs for `[analytics]` lines
- [ ] `/api/status` endpoint reachable and returning correct live/mock flags
- [ ] Error pages tested — 429 rate limit, 504 timeout, 500 server error

### Legal
- [ ] Legal disclaimer visible on every generated report
- [ ] Trademark agent disclaimer present on all trademark results
- [ ] Patent agent disclaimer present on all patent results
- [ ] "Not legal advice" messaging on FAQ page and pricing page

### Performance
- [ ] Production build clean (`npm run build` — zero errors)
- [ ] TypeScript clean (`npm run typecheck` — zero errors)
- [ ] Lint clean (`npm run lint` — zero warnings)
- [ ] Sample reports loading at `/samples` and `/report/sample-*`

---

## Legal Disclaimer

Reports generated by LaunchGuard AI are for informational purposes only and do not constitute legal, financial, or business advice. Trademark, patent, and domain results are based on automated searches and may not be complete or current. Always consult qualified legal and business professionals before making decisions.
