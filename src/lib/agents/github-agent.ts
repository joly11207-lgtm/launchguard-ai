import { AgentDefinition, AgentResult, Evidence, ValidationInput } from "@/types";
import { sleep, randomScore, randomDuration } from "@/lib/utils";
import { searchGitHubRepos } from "@/lib/integrations/github-api";
import { apiMode } from "@/lib/config/env";

export const githubAgent: AgentDefinition = {
  id: "github",
  name: "GitHub Agent",
  description: "Searches GitHub for existing open-source alternatives and community activity.",
  icon: "⌥",
  category: "tech",
  weight: 8,

  async run(input: ValidationInput): Promise<AgentResult> {
    const start = Date.now();
    const query = input.productName || input.businessIdea.slice(0, 60);

    // ── Live mode ──────────────────────────────────────────────────────────────
    // GitHub API works unauthenticated (60 req/hr); token raises it to 5000 req/hr
    const liveData = await searchGitHubRepos(query);

    if (liveData) {
      const repos = liveData.items.slice(0, 6);
      const total = liveData.total_count;
      const topStars = repos[0]?.stargazers_count ?? 0;
      const score = total === 0 ? 90 : topStars > 10000 ? 55 : topStars > 3000 ? 70 : 82;
      const status = score >= 80 ? "pass" : score >= 60 ? "warning" : "fail";

      const evidence: Evidence[] = [
        {
          title: `${total.toLocaleString()} repositories found`,
          source: "GitHub Search API",
          url: `https://github.com/search?q=${encodeURIComponent(query)}&type=repositories`,
          snippet: `Searched: "${query}". Showing top ${repos.length} by stars.`,
          relevance: "high",
        },
        ...repos.map((repo) => ({
          title: repo.full_name,
          source: "GitHub",
          url: repo.html_url,
          snippet: `${repo.stargazers_count.toLocaleString()} ⭐ · ${repo.forks_count} forks · ${repo.open_issues_count} issues${repo.description ? ` — ${repo.description.slice(0, 120)}` : ""}`,
          relevance: (repo.stargazers_count > 1000 ? "high" : "medium") as "high" | "medium" | "low",
        })),
      ];

      return {
        agentId: "github",
        agentName: "GitHub Agent",
        score,
        status,
        executionStatus: "success",
        isMock: false,
        summary: `Found ${total.toLocaleString()} related repositories. Top result: "${repos[0]?.full_name ?? "—"}" with ${topStars.toLocaleString()} stars. ${score >= 80 ? "OSS ecosystem validates demand." : "Established OSS alternatives exist — position around UX and managed hosting."}`,
        evidence,
        risks: [
          topStars > 10000 ? "Dominant OSS project with 10k+ stars may reduce willingness to pay" : "",
          "Self-hosting bias is common in developer audiences",
        ].filter(Boolean),
        recommendations: [
          "Study top repos' open issues to find unmet needs",
          "Position as a managed, enterprise-grade alternative",
          "Contribute to popular repos for community credibility",
        ],
        metadata: { totalRepos: total, topStars, mode: "live" },
        executedAt: new Date().toISOString(),
        durationMs: Date.now() - start,
      };
    }

    // ── Mock fallback ──────────────────────────────────────────────────────────
    await sleep(randomDuration(600, 1400));
    const score = randomScore(55, 90);
    const status = score >= 75 ? "pass" : score >= 55 ? "warning" : "fail";
    const repoCount = Math.floor(Math.random() * 20) + 2;
    const topRepoStars = Math.floor(Math.random() * 8000) + 500;

    return {
      agentId: "github",
      agentName: "GitHub Agent",
      score,
      status,
      executionStatus: "success",
      isMock: true,
      summary: `[Mock] Found ${repoCount} related open-source repositories. Top repo has ${topRepoStars.toLocaleString()} stars. ${score >= 75 ? "OSS ecosystem validates demand." : "Strong OSS alternatives may reduce willingness to pay."}`,
      evidence: [
        { title: `${repoCount} related repositories found`, source: "GitHub Search API (Mock)", url: `https://github.com/search?q=${encodeURIComponent(query)}`, snippet: `Searched for: "${query.slice(0, 40)}". Most starred: ${topRepoStars.toLocaleString()} ⭐`, relevance: "high" },
        { title: "Top OSS Project", source: "GitHub (Mock)", url: "https://github.com/explore", snippet: `awesome-validator: ${topRepoStars.toLocaleString()} stars, 89 contributors.`, relevance: "high" },
        { title: "Community activity", source: "GitHub (Mock)", snippet: `${Math.floor(Math.random() * 200 + 50)} open issues in related projects.`, relevance: "medium" },
      ],
      risks: [
        topRepoStars > 5000 ? "High-starred OSS alternative could reduce willingness to pay" : "OSS projects indicate demand but lack polished UX",
        "Developers may prefer self-hosted solutions",
      ],
      recommendations: [
        "Study top OSS repos to understand what users actually need",
        "Position as managed/hosted version with enterprise features",
        "Contribute to popular repos for community credibility",
      ],
      metadata: { repoCount, topRepoStars, mode: "mock", reason: apiMode.github ? "api-error" : "no-token" },
      executedAt: new Date().toISOString(),
      durationMs: Date.now() - start,
    };
  },
};
