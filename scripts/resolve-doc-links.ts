/**
 * Build-time cross-doc link resolution.
 *
 * Authors write links relative to the *source file* (`../Features/Guilds`) or
 * as short project links (`/docs/Imperat/Suggestions`). Neither can be resolved
 * reliably in the browser: GitHub Pages appends a trailing slash that shifts
 * relative paths by one level, and category folders are slugified in the URL.
 * Here the source layout is known, so every link becomes its canonical
 * `/docs/<project>/<version>/<category>/<slug>` URL.
 */

import { posix } from 'path';

export interface LinkableDoc {
    slug: string;
    /** Site-absolute source path, e.g. `/docs/Voxy/v1/Getting Started/Intro.mdx`. */
    path: string;
    content: string;
    project: string;
    version: string;
    categoryPath?: string;
}

export interface UnresolvedLink {
    source: string;
    href: string;
}

const ASSET_PATTERN = /\.(png|jpe?g|gif|svg|webp|avif|ico|pdf|zip|jar)$/i;

// Code comes first in the alternation so links inside it are left untouched.
const CODE_OR_LINK =
    /^[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^[ \t]*\1[^\n]*$|`[^`\n]+`|(\]\(|\bhref=")([^)\s"]+)/gm;

/** Folder names, slugs and URL segments compare equal ignoring case, spaces and extension. */
function toKey(path: string): string {
    return path
        .replace(/\.mdx?$/i, '')
        .replace(/\s+/g, '-')
        .replace(/^\/+|\/+$/g, '')
        .toLowerCase();
}

function safeDecode(value: string): string {
    try {
        return decodeURIComponent(value);
    } catch {
        return value;
    }
}

function docUrl(doc: LinkableDoc): string {
    return ['/docs', doc.project, doc.version, doc.categoryPath, doc.slug].filter(Boolean).join('/');
}

/**
 * Rewrites the links of every doc in place and returns the ones that match no
 * doc, which are left exactly as authored.
 */
export function resolveDocLinks(docs: LinkableDoc[], latestVersions: Map<string, string>): UnresolvedLink[] {
    const byPath = new Map<string, LinkableDoc>();
    const bySlug = new Map<string, LinkableDoc[]>();

    for (const doc of docs) {
        byPath.set(toKey(docUrl(doc)), doc);
        byPath.set(toKey(doc.path), doc);
        const slugKey = toKey(`${doc.project}/${doc.version}/${doc.slug}`);
        bySlug.set(slugKey, [...(bySlug.get(slugKey) || []), doc]);
    }

    function findTarget(source: LinkableDoc, path: string): LinkableDoc | undefined {
        if (!path.startsWith('/')) {
            return byPath.get(toKey(posix.join(posix.dirname(source.path), path)));
        }

        const [, project, ...tail] = path.split('/').filter(Boolean);
        const hasVersion = /^v\d+$/i.test(tail[0] || '');
        const version = hasVersion
            ? tail[0]
            : project === source.project ? source.version : latestVersions.get(project);
        const rest = hasVersion ? tail.slice(1) : tail;

        const exact = byPath.get(toKey(['docs', project, version, ...rest].join('/')));
        if (exact || rest.length !== 1) return exact;

        // Short link naming only the doc: the source's own category wins when
        // two categories hold a same-named doc.
        const candidates = bySlug.get(toKey(`${project}/${version}/${rest[0]}`)) || [];
        return candidates.find(d => d.categoryPath === source.categoryPath) || candidates[0];
    }

    const unresolved: UnresolvedLink[] = [];

    for (const doc of docs) {
        doc.content = doc.content.replace(CODE_OR_LINK, (match, _fence, prefix, href) => {
            if (!href || /^([a-z][a-z\d+.-]*:|#|\/\/)/i.test(href)) return match;

            const [, rawPath, suffix] = href.match(/^([^?#]*)(.*)$/)!;
            const path = safeDecode(rawPath);
            if (ASSET_PATTERN.test(path) || (path.startsWith('/') && !path.startsWith('/docs/'))) return match;

            const target = findTarget(doc, path);
            if (!target) {
                unresolved.push({ source: doc.path, href });
                return match;
            }
            return `${prefix}${encodeURI(docUrl(target))}${suffix}`;
        });
    }

    return unresolved;
}
