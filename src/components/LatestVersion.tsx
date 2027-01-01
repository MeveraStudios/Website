import { useEffect, useState } from 'react';
import { fetchLatestTag } from '@/lib/githubVersion';

interface LatestVersionProps {
  owner: string;
  repo: string;
  stripV?: boolean;
  codeBlock?: boolean;
  /**
   * When supplied, this literal version is rendered instead of fetching the
   * latest GitHub release. Lets a doc page pin a specific snapshot/release
   * without losing the auto-fetched default for unpinned pages.
   */
  version?: string;
  /**
   * When true, derive the next-minor `-SNAPSHOT` from the resolved tag.
   * E.g. `3.4.0` → `3.5.0-SNAPSHOT` (matches the documented convention).
   * Combined with `version`, the pin still wins.
   */
  snapshot?: boolean;
  children?: (version: string) => React.ReactNode;
}

/**
 * Compute the next-minor `-SNAPSHOT` from a release tag, mirroring the
 * "snapshot of the next minor" convention shown in the docs.
 */
function nextSnapshotVersion(tag: string): string {
  const cleaned = tag.replace(/^v/i, '').split('-')[0]; // drop pre-release suffix
  const parts = cleaned.split('.').map(p => parseInt(p, 10));
  while (parts.length < 3) parts.push(0);
  const [maj, min] = parts;
  if (Number.isNaN(maj) || Number.isNaN(min)) return `${tag}-SNAPSHOT`;
  return `${maj}.${min + 1}.0-SNAPSHOT`;
}

/** Shown when GitHub cannot be reached and no earlier answer is cached. */
const UNRESOLVED = 'LATEST_VERSION';

export default function LatestVersion({ owner, repo, stripV = true, codeBlock = false, version: pinnedVersion, snapshot = false, children }: LatestVersionProps) {
  const repository = `${owner}/${repo}`;
  const [fetched, setFetched] = useState<{ repository: string; tag: string | null }>();

  useEffect(() => {
    // Page pinned an explicit version — skip the network round-trip entirely.
    if (pinnedVersion) return;

    let active = true;
    fetchLatestTag(owner, repo).then((tag) => {
      if (active) setFetched({ repository: `${owner}/${repo}`, tag });
    });
    return () => {
      active = false;
    };
  }, [owner, repo, pinnedVersion]);

  const resolve = (): string => {
    if (pinnedVersion) return pinnedVersion;
    if (fetched?.repository !== repository) return 'loading...';
    if (!fetched.tag) return UNRESOLVED;
    const tag = stripV ? fetched.tag.replace(/^v/, '') : fetched.tag;
    return snapshot ? nextSnapshotVersion(tag) : tag;
  };
  const version = resolve();

  if (typeof children === 'function') {
    return children(version);
  }

  return codeBlock ? <code>{version}</code> : version;
}
