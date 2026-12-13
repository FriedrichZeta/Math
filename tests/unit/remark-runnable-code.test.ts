import { describe, expect, it } from 'vitest';
import remarkRunnableCode from '../../src/lib/remark/remark-runnable-code';

type Node = { type: string; [key: string]: unknown };

function transform(children: Node[]) {
  const tree = { type: 'root', children };
  remarkRunnableCode()(tree as never);
  return tree.children as Node[];
}

const attrs = (node: Node) =>
  Object.fromEntries(
    (node.attributes as { name: string; value: string }[]).map((a) => [a.name, a.value]),
  );

describe('remarkRunnableCode', () => {
  it('turns an exercise code block into a CodeRunner element', () => {
    const [node] = transform([
      { type: 'code', lang: 'python', meta: 'exercise expected="42"', value: 'print(41)' },
    ]);
    expect(node.type).toBe('mdxJsxFlowElement');
    expect(node.name).toBe('CodeRunner');
    expect(attrs(node)).toEqual({ language: 'python', code: 'print(41)', mode: 'exercise', expected: '42' });
  });

  it('leaves ordinary code blocks alone', () => {
    const code = { type: 'code', lang: 'js', meta: null, value: 'x' };
    expect(transform([code])[0]).toBe(code);
  });

  it('finds code blocks nested inside other nodes', () => {
    const [list] = transform([
      { type: 'listItem', children: [{ type: 'code', lang: 'js', meta: 'run', value: '1' }] },
    ]);
    expect((list.children as Node[])[0].name).toBe('CodeRunner');
  });
});
