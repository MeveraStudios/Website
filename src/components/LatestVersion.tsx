import { useEffect, useState } from 'react';
import { fetchLatestTag, fetchSnapshotVersion } from '@/lib/githubVersion';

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
   * When true, render the version of the snapshots that the repository publishes, which its
   * build script declares, instead of the latest release. Combined with `version`, the pin
   * still wins.
   */
  snapshot?: boolean;
  children?: (version: string) => React.ReactNode;
}

/** Shown when GitHub cannot be reached and no earlier answer is cached. */
const UNRESOLVED = 'LATEST_VERSION';

export default function LatestVersion({ owner, repo, stripV = true, codeBlock = false, version: pinnedVersion, snapshot = false, children }: LatestVersionProps) {
  const source = `${owner}/${repo}${snapshot ? '#snapshot' : ''}`;
  const [fetched, setFetched] = useState<{ source: string; version: string | null }>();

  useEffect(() => {
    // Page pinned an explicit version — skip the network round-trip entirely.
    if (pinnedVersion) return;

    let active = true;
    const fetchVersion = snapshot ? fetchSnapshotVersion : fetchLatestTag;
    fetchVersion(owner, repo).then((resolved) => {
      if (active) setFetched({ source, version: resolved });
    });
    return () => {
      active = false;
    };
  }, [owner, repo, snapshot, source, pinnedVersion]);

  const resolve = (): string => {
    if (pinnedVersion) return pinnedVersion;
    if (fetched?.source !== source) return 'loading...';
    if (!fetched.version) return UNRESOLVED;
    return stripV ? fetched.version.replace(/^v/, '') : fetched.version;
  };
  const version = resolve();

  if (typeof children === 'function') {
    return children(version);
  }

  return codeBlock ? <code>{version}</code> : version;
}
