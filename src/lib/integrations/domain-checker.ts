import { env } from "@/lib/config/env";
import { sleep } from "@/lib/utils";

export interface DomainCheckResult {
  domain: string;
  available: boolean;
  registrar?: string;
  expiresAt?: string;
  isMock: boolean;
}

export interface DomainProvider {
  name: string;
  check(domain: string): Promise<DomainCheckResult>;
}

// ── Mock provider ──────────────────────────────────────────────────────────────
class MockDomainProvider implements DomainProvider {
  name = "Mock";

  async check(domain: string): Promise<DomainCheckResult> {
    await sleep(150 + Math.random() * 100);
    return { domain, available: Math.random() > 0.45, isMock: true };
  }
}

// ── Domainr provider (via RapidAPI) ───────────────────────────────────────────
// API docs: https://rapidapi.com/domainr/api/domainr
class DomainrProvider implements DomainProvider {
  name = "Domainr";
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async check(domain: string): Promise<DomainCheckResult> {
    try {
      const res = await fetch(
        `https://domainr.p.rapidapi.com/v2/status?domain=${domain}`,
        {
          headers: {
            "X-RapidAPI-Key": this.apiKey,
            "X-RapidAPI-Host": "domainr.p.rapidapi.com",
          },
        }
      );
      if (!res.ok) throw new Error(`Domainr status ${res.status}`);
      const data = (await res.json()) as {
        status?: { domain: string; summary: string }[];
      };
      const status = data.status?.[0];
      return {
        domain,
        available: status?.summary === "available",
        isMock: false,
      };
    } catch {
      // Degrade gracefully to mock on API error
      return { domain, available: Math.random() > 0.45, isMock: true };
    }
  }
}

let _provider: DomainProvider | null = null;

export function getDomainProvider(): DomainProvider {
  if (!_provider) {
    _provider = env.domainApiKey
      ? new DomainrProvider(env.domainApiKey)
      : new MockDomainProvider();
  }
  return _provider;
}

export async function checkMultipleDomains(
  base: string,
  tlds: string[]
): Promise<DomainCheckResult[]> {
  const provider = getDomainProvider();
  return Promise.all(tlds.map((tld) => provider.check(`${base}${tld}`)));
}
