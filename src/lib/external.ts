export interface DevtoArticle {
  title: string;
  description: string;
  published_at: string;
  tag_list: string[];
  url: string;
  reading_time_minutes?: number;
}

const DEFAULT_TIMEOUT_MS = 5000;

/** Fetch all published Dev.to articles for a user with a bounded timeout. */
export async function fetchDevtoArticles(
  username: string,
  perPage = 1000
): Promise<DevtoArticle[]> {
  try {
    const res = await fetch(
      `https://dev.to/api/articles?username=${encodeURIComponent(username)}&per_page=${perPage}`,
      { signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS) }
    );
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}
