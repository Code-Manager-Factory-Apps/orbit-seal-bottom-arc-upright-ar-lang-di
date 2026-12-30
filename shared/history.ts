import { useCallback, useEffect, useMemo, useState } from 'react';
import { seed, type Doc, type Mode, type Pair } from './model';

const DRAFT_PREFIX = 'orbit:draft:';
const HISTORY_LIMIT = 120;
interface HistoryState { pair: Pair; past: Pair[]; future: Pair[] }
const clone = <T,>(value: T): T => structuredClone(value);
const validPair = (x: unknown): x is Pair => {
  if (!x || typeof x !== 'object') return false;
  const p = x as Partial<Pair>;
  return !!p.a && !!p.b && typeof p.critique === 'string';
};

function readDraft(mode: Mode): Pair {
  try {
    const raw = localStorage.getItem(`${DRAFT_PREFIX}${mode}`);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (validPair(parsed) && parsed.a.mode === mode && parsed.b.mode === mode) return parsed;
    }
  } catch { /* a damaged or unavailable draft starts from a clean seed */ }
  return seed(mode);
}

export function useProject(mode: Mode) {
  const [history, setHistory] = useState<HistoryState>(() => ({ pair: readDraft(mode), past: [], future: [] }));

  useEffect(() => {
    setHistory(current => current.pair.b.mode === mode ? current : { pair: readDraft(mode), past: [], future: [] });
  }, [mode]);

  useEffect(() => {
    if (history.pair.a.mode !== mode || history.pair.b.mode !== mode) return;
    try { localStorage.setItem(`${DRAFT_PREFIX}${mode}`, JSON.stringify(history.pair)); }
    catch { /* private browsing and quota limits must not break editing */ }
  }, [history.pair, mode]);

  const commit = useCallback((make: (current: Pair) => Pair) => {
    setHistory(current => {
      const updated = make(current.pair);
      const next = clone(updated);
      // Edits share an immutable pinned A. Pin, swap and reset start a new comparison.
      if (updated.a === current.pair.a) next.a = current.pair.a;
      if (JSON.stringify(next) === JSON.stringify(current.pair)) return current;
      return { pair: next, past: [...current.past, current.pair].slice(-HISTORY_LIMIT), future: [] };
    });
  }, []);

  const edit = useCallback((patch: Partial<Doc>) => commit(current => ({ ...current, b: { ...current.b, ...patch } })), [commit]);
  const load = useCallback((pair: Pair) => {
    if (!validPair(pair)) throw new TypeError('Project must contain A and B documents and a critique.');
    setHistory({ pair: clone(pair), past: [], future: [] });
  }, []);
  const act = useCallback((op: 'pin' | 'swap' | 'undo' | 'redo' | 'reset' | 'fail') => {
    if (op === 'undo') {
      setHistory(current => current.past.length ? {
        pair: current.past[current.past.length - 1], past: current.past.slice(0, -1), future: [current.pair, ...current.future],
      } : current);
    } else if (op === 'redo') {
      setHistory(current => current.future.length ? {
        pair: current.future[0], past: [...current.past, current.pair].slice(-HISTORY_LIMIT), future: current.future.slice(1),
      } : current);
    } else if (op === 'pin') commit(current => ({ ...current, a: clone(current.b), failure: undefined }));
    else if (op === 'swap') commit(current => ({ ...current, a: current.b, b: current.a, failure: undefined }));
    else if (op === 'fail') {
      setHistory(current => {
        if (current.pair.failure) return current;
        const failure = clone(current.pair.b);
        const mark = (pair: Pair) => pair.a === current.pair.a ? { ...pair, failure } : pair;
        return { pair: mark(current.pair), past: current.past.map(mark), future: current.future.map(mark) };
      });
    }
    else commit(() => seed(mode));
  }, [commit, mode]);
  const critique = useCallback((value: string) => commit(current => ({ ...current, critique: value })), [commit]);

  return useMemo(() => ({ pair: history.pair, edit, load, act, critique, canUndo: history.past.length > 0, canRedo: history.future.length > 0 }), [history, edit, load, act, critique]);
}
