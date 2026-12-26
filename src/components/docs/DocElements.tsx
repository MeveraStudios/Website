/**
 * Elements shared by MarkdownRenderer and MDXRenderer.
 */

import { isValidElement, type ComponentProps, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { slugify } from '@/lib/utils';

/**
 * If `href` points at the same project's docs without a version segment,
 * inject the active version. `scripts/precompile-docs.ts` already writes
 * canonical URLs; this covers links it could not resolve.
 */
function rewriteDocHref(href: string, projectId?: string, version?: string): string {
  if (!projectId || !version) return href;

  if (!href.startsWith('/docs/')) {
    if (href.startsWith('#') || href.startsWith('mailto:')) return href;
    try {
      const resolved = new URL(href, window.location.href);
      href = resolved.pathname + resolved.hash;
    } catch {
      return href;
    }
  }

  const parts = href.split('#');
  const pathPart = parts[0];
  const hashPart = parts[1] !== undefined ? `#${parts[1]}` : '';

  const segments = pathPart.split('/').filter(Boolean);
  if (segments.length < 2) return href;
  if (segments[1] !== projectId) return href;

  if (segments.length >= 3 && /^v\d+$/i.test(segments[2])) return href;

  const rest = segments.slice(2).join('/');
  return rest
    ? `/docs/${projectId}/${version}/${rest}${hashPart}`
    : `/docs/${projectId}/${version}${hashPart}`;
}

interface DocLinkProps extends ComponentProps<'a'> {
  projectId?: string;
  version?: string;
}

/** Links between docs go through the router; everything else is a plain anchor. */
export function DocLink({ href, projectId, version, children, ...props }: DocLinkProps) {
  if (href?.startsWith('http')) {
    return <a {...props} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
  }

  const finalHref = href && rewriteDocHref(href, projectId, version);
  if (finalHref?.startsWith('/docs/')) {
    return <Link {...props} to={finalHref}>{children}</Link>;
  }
  return <a {...props} href={finalHref}>{children}</a>;
}

/** Plain text of rendered children, including text nested in inline code. */
function nodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join('');
  if (isValidElement<{ children?: ReactNode }>(node)) return nodeText(node.props.children);
  return '';
}

/** Heading with an anchor link. `id` comes from rehypeHeadingIds (h2–h6). */
export function DocHeading({ level, id, children }: { level: 1 | 2 | 3 | 4 | 5 | 6; id?: string; children: ReactNode }) {
  const slug = id || slugify(nodeText(children));
  const Tag = `h${level}` as const;

  return (
    <Tag id={slug} className="group scroll-mt-20">
      <a href={`#${slug}`} className="no-underline hover:no-underline">
        {children}
        <span
          aria-hidden="true"
          className="ml-2 opacity-0 group-hover:opacity-50 transition-opacity text-muted-foreground"
        >
          #
        </span>
      </a>
    </Tag>
  );
}
