import { useEffect, useState } from 'react';

/**
 * False during server rendering and hydration, true afterwards. Progress lives in
 * localStorage, so progress UI stays invisible (but keeps its space) until mounted.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
