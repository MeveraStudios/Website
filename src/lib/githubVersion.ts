/**
 * Resolves the latest released version of a GitHub repository in the browser.
 *
 * The published release marked "latest" wins. Repositories without any release fall back to
 * their highest version tag. Answers are cached briefly, and the last known one is served when
 * GitHub cannot be reached (anonymous API calls are rate limited per visitor).
 */

const API_URL = 'https://api.github.com/repos';
const CACHE_PREFIX = 'mevera:latest-tag:';

export const CACHE_TTL_MS = 10 * 60 * 1000;

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

export interface VersionSources {
  fetch: (url: string) => Promise<Response>;
  storage?: KeyValueStore;
  now: () => number;
}

interface CachedTag {
  tag: string;
  fetchedAt: number;
}

const pending = new Map<string, Promise<string | null>>();

function browserStorage(): KeyValueStore | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined; // storage blocked by the browser
  }
}

function browserSources(): VersionSources {
  return { fetch: (url) => fetch(url), storage: browserStorage(), now: Date.now };
}

function readCache(storage: KeyValueStore | undefined, key: string): CachedTag | null {
  try {
    const raw = storage?.getItem(key);
    const cached = raw ? (JSON.parse(raw) as Partial<CachedTag>) : null;
    return typeof cached?.tag === 'string' && typeof cached.fetchedAt === 'number'
      ? { tag: cached.tag, fetchedAt: cached.fetchedAt }
      : null;
  } catch {
    return null;
  }
}

function writeCache(storage: KeyValueStore | undefined, key: string, value: CachedTag): void {
  try {
    storage?.setItem(key, JSON.stringify(value));
  } catch {
    // A full or blocked storage only costs one extra request later.
  }
}

/** Numeric parts of a stable version tag such as `v4.10.0`, or null for anything else. */
function parseStable(tag: string): number[] | null {
  const match = /^v?(\d+(?:\.\d+)*)$/i.exec(tag);
  return match ? match[1].split('.').map(Number) : null;
}

function compareVersions(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

export function highestTag(tags: string[]): string | null {
  let best: { tag: string; parts: number[] } | null = null;
  for (const tag of tags) {
    const parts = parseStable(tag);
    if (parts && (!best || compareVersions(parts, best.parts) > 0)) {
      best = { tag, parts };
    }
  }
  return best?.tag ?? tags[0] ?? null;
}

async function requestLatestTag(repository: string, sources: VersionSources): Promise<string | null> {
  const release = await sources.fetch(`${API_URL}/${repository}/releases/latest`);
  if (release.ok) {
    const { tag_name: tag } = (await release.json()) as { tag_name?: string };
    return tag ?? null;
  }
  if (release.status !== 404) return null;

  const response = await sources.fetch(`${API_URL}/${repository}/tags?per_page=100`);
  if (!response.ok) return null;
  const tags = (await response.json()) as { name: string }[];
  return highestTag(tags.map(({ name }) => name));
}

export function fetchLatestTag(
  owner: string,
  repo: string,
  sources: VersionSources = browserSources(),
): Promise<string | null> {
  const repository = `${owner}/${repo}`;
  const key = `${CACHE_PREFIX}${repository.toLowerCase()}`;
  const cached = readCache(sources.storage, key);
  if (cached && sources.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return Promise.resolve(cached.tag);
  }

  // Several snippets on one page share a single request.
  let request = pending.get(key);
  if (!request) {
    request = requestLatestTag(repository, sources)
      .catch(() => null)
      .then((tag) => {
        if (tag) writeCache(sources.storage, key, { tag, fetchedAt: sources.now() });
        return tag ?? cached?.tag ?? null;
      })
      .finally(() => pending.delete(key));
    pending.set(key, request);
  }
  return request;
}
