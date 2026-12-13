import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import {
  bracketMatching,
  defaultHighlightStyle,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
} from '@codemirror/language';
import { Compartment, EditorState, Prec } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { EditorView, drawSelection, highlightActiveLine, keymap, lineNumbers } from '@codemirror/view';
import { useEffect, useRef } from 'react';
import type { RunnableLanguage } from '../../lib/runner/code-meta';

interface Props {
  /** Starting text; changing `resetKey` puts this text back into the editor. */
  value: string;
  resetKey: number;
  language: RunnableLanguage;
  label: string;
  onChange: (value: string) => void;
  onRun: () => void;
}

const isDark = () => document.documentElement.classList.contains('dark');

const baseTheme = EditorView.theme({
  '&': { fontSize: '14px' },
  '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6', maxHeight: '24rem' },
  '.cm-content': { padding: '12px 0' },
  '.cm-gutters': { border: 'none' },
});
const lightTheme = EditorView.theme({
  '&': { backgroundColor: '#ffffff' },
  '.cm-gutters': { backgroundColor: '#f8fafc', color: '#94a3b8' },
  '.cm-activeLine': { backgroundColor: '#f1f5f9' },
  '.cm-activeLineGutter': { backgroundColor: '#e2e8f0' },
});

/** CodeMirror 6 editor. Esc then Tab moves focus out (Tab indents while editing). */
export default function CodeEditor({ value, resetKey, language, label, onChange, onRun }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const callbacks = useRef({ onChange, onRun });
  callbacks.current = { onChange, onRun };

  useEffect(() => {
    const theme = new Compartment();
    const themeFor = () => (isDark() ? oneDark : [syntaxHighlighting(defaultHighlightStyle), lightTheme]);

    const editor = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          Prec.highest(
            keymap.of([{ key: 'Mod-Enter', run: () => (callbacks.current.onRun(), true) }]),
          ),
          lineNumbers(),
          history(),
          drawSelection(),
          highlightActiveLine(),
          indentOnInput(),
          bracketMatching(),
          indentUnit.of('    '),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          language === 'python' ? python() : javascript(),
          baseTheme,
          theme.of(themeFor()),
          EditorView.contentAttributes.of({ 'aria-label': label }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) callbacks.current.onChange(update.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = editor;

    // Follow the site's light/dark toggle live.
    const observer = new MutationObserver(() => editor.dispatch({ effects: theme.reconfigure(themeFor()) }));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      observer.disconnect();
      editor.destroy();
      view.current = null;
    };
    // The editor is created once; later `value` changes arrive via resetKey.
  }, [language, label]);

  useEffect(() => {
    const editor = view.current;
    if (!editor || resetKey === 0) return;
    editor.dispatch({ changes: { from: 0, to: editor.state.doc.length, insert: value } });
  }, [resetKey]);

  return <div ref={host} className="overflow-hidden" />;
}
