/** Callout boxes authors can use in lessons: <Callout type="tip">…</Callout>. */

export const CALLOUT_TYPES = ['tip', 'note', 'warning'] as const;
export type CalloutType = (typeof CALLOUT_TYPES)[number];

const LABELS: Record<CalloutType, string> = {
  tip: 'Tip',
  note: 'Note',
  warning: 'Watch out',
};

function isCalloutType(type: string): type is CalloutType {
  return (CALLOUT_TYPES as readonly string[]).includes(type);
}

/** Validates a callout type (failing the build on typos) and returns its default label. */
export function calloutConfig(type: string): { label: string; tone: CalloutType } {
  if (!isCalloutType(type)) {
    throw new Error(`Unknown callout type "${type}". Use one of: ${CALLOUT_TYPES.join(', ')}.`);
  }
  return { label: LABELS[type], tone: type };
}
