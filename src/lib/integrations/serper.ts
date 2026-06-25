import { env } from "@/lib/config/env";

export interface SerperOrganic {
  title: string;
  link: string;
  snippet: string;
  position: number;
  domain?: string;
}

export interface SerperResponse {
  organic: SerperOrganic[];
  searchParameters: { q: string };
  answerBox?: { answer?: string; snippet?: string };
  knowledgeGraph?: { title?: string; description?: string };
}

export async function serperSearch(
  query: string,
  num = 10
): Promise<SerperResponse | null> {
  if (!env.serperApiKey) return null;

  try {
    const res = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": env.serperApiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ q: query, num }),
    });
    if (!res.ok) return null;
    return res.json() as Promise<SerperResponse>;
  } catch {
    return null;
  }
}
