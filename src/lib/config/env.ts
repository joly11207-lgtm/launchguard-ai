// Central env config — all process.env access goes through here.
// NEXT_PUBLIC_ vars are inlined at build time and safe to use in client code.
// All others are server-only.

export const env = {
  // Supabase
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",

  // External APIs (server-only)
  serperApiKey: process.env.SERPER_API_KEY ?? "",
  githubToken: process.env.GITHUB_TOKEN ?? "",
  domainApiKey: process.env.DOMAIN_API_KEY ?? "",
} as const;

// Which integrations are live vs mock
export const apiMode = {
  supabase: !!(env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceRoleKey),
  serper: !!env.serperApiKey,
  github: !!env.githubToken,
  domain: !!env.domainApiKey,
} as const;

// True if ALL APIs are configured (no mock data anywhere)
export const isFullyLive = Object.values(apiMode).every(Boolean);

// True if ANY API is in mock mode
export const hasMockAgents = !isFullyLive;
