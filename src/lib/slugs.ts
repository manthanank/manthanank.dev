/** Convert a blog series display title into its canonical URL slug. */
export function toSeriesSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

const SLUG_RE = /^[a-zA-Z0-9][a-zA-Z0-9-_]{0,100}$/;

/** Validate dynamic route slugs used in database counters. */
export function isValidSlug(slug: string | undefined): slug is string {
  return typeof slug === 'string' && SLUG_RE.test(slug);
}

/**
 * Deduplicate tags case-insensitively while preferring mixed/capitalized
 * forms (e.g. "Angular" over "angular", "TypeScript" over "typescript").
 */
export function dedupeTagsCaseInsensitive(tags: Iterable<string>): string[] {
  const canonical = new Map<string, string>();
  for (const raw of tags) {
    const tag = raw.trim();
    if (!tag) continue;
    const key = tag.toLowerCase();
    const existing = canonical.get(key);
    if (!existing || (existing === existing.toLowerCase() && tag !== tag.toLowerCase())) {
      canonical.set(key, tag);
    }
  }
  return Array.from(canonical.values()).sort((a, b) => a.localeCompare(b));
}
