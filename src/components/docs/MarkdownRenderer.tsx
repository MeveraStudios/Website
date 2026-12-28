/**
 * MarkdownRenderer Component
 *
 * Renders markdown content with react-markdown.
 * Heading IDs are assigned at the AST level by rehypeHeadingIds — no React-side
 * counter or ref needed, so StrictMode double-rendering is a non-issue.
 */

import { memo, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import rehypeRaw from 'rehype-raw';
import remarkAdmonitions from './remark-admonitions';
import remarkCodeMeta from './remark-code-meta';
import { CodeBlock } from './CodeBlock';
import { parseCodeMeta } from './parseCodeMeta';
import { Admonition } from './Admonition';
import { SmartImg } from './SmartImg';
import { DocHeading, DocLink } from './DocElements';
import { MermaidDiagram } from '@lightenna/react-mermaid-diagram';
import { Tabs as TabsComponent, TabItem as TabItemComponent } from './Tabs.tsx';
import LatestVersionBlockComponent from '@/components/LatestVersionBlock';
import SnapshotRepoBlockComponent from '@/components/SnapshotRepoBlock';
import ShadingBlockComponent from '@/components/ShadingBlock';
import { cn, rehypeHeadingIds } from '@/lib/utils';
import '@/styles/admonitions.css';
import '@/styles/code-theme.css';
import '@/styles/tabs.css';

interface MarkdownRendererProps {
  content: string;
  className?: string;
  /** Active project — used to rewrite version-less /docs/<project>/... links. */
  projectId?: string;
  /** Active version — injected into rewritten cross-doc links. */
  version?: string;
}

// ─── Component map factory — needs projectId/version for link rewriting. ─────

function buildComponents(projectId?: string, version?: string) {
  return {
  code({ className, children, inline, ...props }: any) {
    if (inline || !className) {
      return (
        <code
          className="code-inline"
          {...props}
        >
          {children}
        </code>
      );
    }
    const language = className?.replace('language-', '');
    if (language === 'mermaid') {
      return (
        <div className="my-6 w-full overflow-x-auto rounded-lg border border-white/10 bg-white/[0.02] p-6 flex justify-center [&_svg]:!max-w-[480px] [&_svg]:w-full [&_svg]:h-auto">
          <MermaidDiagram>{String(children)}</MermaidDiagram>
        </div>
      );
    }
    const meta = parseCodeMeta(props['data-meta']);
    return (
      <CodeBlock className={className} {...meta}>
        {String(children)}
      </CodeBlock>
    );
  },

  h1: ({ id, children }: any) => <DocHeading level={1} id={id}>{children}</DocHeading>,
  h2: ({ id, children }: any) => <DocHeading level={2} id={id}>{children}</DocHeading>,
  h3: ({ id, children }: any) => <DocHeading level={3} id={id}>{children}</DocHeading>,
  h4: ({ id, children }: any) => <DocHeading level={4} id={id}>{children}</DocHeading>,
  h5: ({ id, children }: any) => <DocHeading level={5} id={id}>{children}</DocHeading>,
  h6: ({ id, children }: any) => <DocHeading level={6} id={id}>{children}</DocHeading>,

  div({ className, children, ...props }: any) {
    if (className?.includes('admonition')) {
      const type = (props as Record<string, any>)['data-admonition-type'] || 'note';
      const title = (props as Record<string, any>)['data-admonition-title'];
      const icon = (props as Record<string, any>)['data-admonition-icon'];
      const sideColor = (props as Record<string, any>)['data-admonition-side-color'];
      const bgColor = (props as Record<string, any>)['data-admonition-bg-color'];
      return (
        <Admonition type={type} title={title} icon={icon} sideColor={sideColor} bgColor={bgColor}>
          {children}
        </Admonition>
      );
    }
    return <div className={className} {...props}>{children}</div>;
  },

  Tabs: ({ defaultValue, children, className, group }: any) => (
    <TabsComponent defaultValue={defaultValue} className={className} group={group}>{children}</TabsComponent>
  ),
  TabItem: ({ value, label, icon, children }: any) => (
    <TabItemComponent value={value} label={label} icon={icon}>{children}</TabItemComponent>
  ),
  LatestVersionBlock: ({ owner, repo, group, id, version, snapshot }: any) => (
    <LatestVersionBlockComponent owner={owner} repo={repo} group={group} id={id} version={version} snapshot={snapshot} />
  ),
  latestversionblock: ({ owner, repo, group, id, version, snapshot }: any) => (
    <LatestVersionBlockComponent owner={owner} repo={repo} group={group} id={id} version={version} snapshot={snapshot} />
  ),
  SnapshotRepoBlock: () => <SnapshotRepoBlockComponent />,
  snapshotrepoblock: () => <SnapshotRepoBlockComponent />,
  ShadingBlock: () => <ShadingBlockComponent />,
  shadingblock: () => <ShadingBlockComponent />,
  tabs: ({ defaultvalue, children, className, group }: any) => (
    <TabsComponent defaultValue={defaultvalue} className={className} group={group}>{children}</TabsComponent>
  ),
  tabitem: ({ value, label, icon, children }: any) => (
    <TabItemComponent value={value} label={label} icon={icon}>{children}</TabItemComponent>
  ),

  a: ({ children, ...props }: any) => (
    <DocLink {...props} projectId={projectId} version={version}>{children}</DocLink>
  ),

  img: ({ src, alt, ...props }: any) => (
    <SmartImg src={src} alt={alt} className="rounded-lg max-w-full h-auto" {...props} />
  ),

  blockquote: ({ children, ...props }: any) => (
    <blockquote className="bg-muted/30 rounded-lg px-5 py-4 italic my-4 text-muted-foreground" {...props}>
      {children}
    </blockquote>
  ),

  table: ({ children, ...props }: any) => (
    <div className="overflow-x-auto my-6">
      <table className="min-w-full divide-y divide-border" {...props}>{children}</table>
    </div>
  ),
  };
}

// ─── Renderer ─────────────────────────────────────────────────────────────────

export const MarkdownRenderer = memo(({ content, className, projectId, version }: MarkdownRendererProps) => {
  const remarkPlugins = useMemo(
    () => [remarkGfm, remarkDirective, remarkAdmonitions, remarkCodeMeta],
    []
  );
  const rehypePlugins = useMemo(() => [rehypeRaw, rehypeHeadingIds], []);
  const components = useMemo(() => buildComponents(projectId, version), [projectId, version]);

  return (
    <div className={cn('prose prose-invert', className)}>
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={components as any}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});

MarkdownRenderer.displayName = 'MarkdownRenderer';

export default MarkdownRenderer;

export { CodeBlock } from './CodeBlock';
