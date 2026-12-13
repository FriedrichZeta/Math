/**
 * Remark plugin: turns code blocks marked `run` or `exercise` into <CodeRunner />
 * elements, which lesson pages render as an interactive editor.
 */
import type { Root } from 'mdast';
import { parseCodeMeta } from '../runner/code-meta';

interface MdNode {
  type: string;
  lang?: string | null;
  meta?: string | null;
  value?: string;
  children?: MdNode[];
  [key: string]: unknown;
}

function toCodeRunner(node: MdNode): MdNode | null {
  if (node.type !== 'code') return null;
  const meta = parseCodeMeta(node.lang ?? null, node.meta ?? null);
  if (!meta) return null;
  const props: Record<string, string> = { language: meta.language, code: node.value ?? '', mode: meta.mode };
  if (meta.expected !== undefined) props.expected = meta.expected;
  if (meta.hint !== undefined) props.hint = meta.hint;
  return {
    type: 'mdxJsxFlowElement',
    name: 'CodeRunner',
    attributes: Object.entries(props).map(([name, value]) => ({ type: 'mdxJsxAttribute', name, value })),
    children: [],
  };
}

function walk(node: MdNode): void {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    const replacement = toCodeRunner(child);
    if (replacement) return replacement;
    walk(child);
    return child;
  });
}

export default function remarkRunnableCode() {
  return (tree: Root) => walk(tree as unknown as MdNode);
}
