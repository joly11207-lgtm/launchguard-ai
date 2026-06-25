import { env } from "@/lib/config/env";

export interface GitHubRepo {
  id: number;
  full_name: string;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string;
  language: string | null;
  topics?: string[];
}

export interface GitHubSearchResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GitHubRepo[];
}

export async function searchGitHubRepos(
  query: string,
  perPage = 8
): Promise<GitHubSearchResponse | null> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
  };
  // Token is optional — GitHub allows unauthenticated search at 60 req/hr
  if (env.githubToken) {
    headers["Authorization"] = `Bearer ${env.githubToken}`;
  }

  try {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${perPage}`;
    const res = await fetch(url, { headers, next: { revalidate: 300 } });
    if (!res.ok) return null;
    return res.json() as Promise<GitHubSearchResponse>;
  } catch {
    return null;
  }
}
