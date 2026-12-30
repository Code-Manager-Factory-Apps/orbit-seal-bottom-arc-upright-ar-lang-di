import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface GridProps {
  grid: string[];
  snap: number;
  lang: 'en' | 'ar';
  onChange: (grid: string[]) => void;
  onSnapChange?: (snap: number) => void;
}

const GRID_SIZE = 12;
const SNAP_OPTIONS = [8, 10, 12, 16];

// Sample Square Kufi "نسيم" stroke layout on a 12x12 grid
const KUFI_SAMPLE: string[] = [
  '1,3', '1,4', '1,5', '1,6', '1,7', '2,7', '3,7', '4,7',
  '4,5', '4,6', '5,7', '6,7', '7,7',
  '7,5', '7,6', '8,5', '8,6', '8,7', '9,7', '10,7',
  '10,4', '10,5', '10,6', '10,8', '10,9', '9,9', '8,9',
  '2,2', '6,9', '7,9',
];

const COPY = {
  en: {
    title: 'Square Kufi Grid',
    draw: 'Draw',
    erase: 'Erase',
    undo: 'Undo grid edit',
    clear: 'Clear',
    sample: 'Kufi sample',
    snap: 'Snap',
    cells: 'cells',
    hint: 'Drag to draw or erase. Arrow keys move, Space/Enter toggles, Ctrl+Z undoes.',
  },
  ar: {
    title: 'شبكة الكوفي التربيعي',
    draw: 'رسم',
    erase: 'مسح',
    undo: 'تراجع',
    clear: 'تفريغ',
    sample: 'نموذج نسيم',
    snap: 'الالتقاط',
    cells: 'مربعًا',
    hint: 'اسحبي للرسم أو المسح. الأسهم للتنقل، مسافة/إدخال للتبديل، وCtrl+Z للتراجع.',
  },
} as const;

function parseKey(key: string): [number, number] | null {
  const [c, r] = key.split(',').map(Number);
  if (Number.isInteger(c) && Number.isInteger(r) && c >= 0 && c < GRID_SIZE && r >= 0 && r < GRID_SIZE) {
    return [c, r];
  }
  return null;
}

export function Grid({ grid, snap, lang, onChange, onSnapChange }: GridProps) {
  const t = COPY[lang];
  const isRtl = lang === 'ar';
  const [tool, setTool] = useState<'draw' | 'erase'>('draw');
  const [past, setPast] = useState<string[][]>([]);
  const [cursor, setCursor] = useState<[number, number]>([0, 0]);
  const paintingRef = useRef<boolean>(false);
  const strokeSnapshotRef = useRef<string[] | null>(null);
  const latestGridRef = useRef<string[]>(grid);
  latestGridRef.current = grid;

  const activeSet = useMemo(() => new Set(grid), [grid]);

  const commit = useCallback((next: string[], pushUndo = true) => {
    const unique = Array.from(new Set(next)).filter((k) => parseKey(k) !== null).sort();
    if (pushUndo) {
      setPast((prev) => [...prev.slice(-39), [...latestGridRef.current]]);
    }
    onChange(unique);
  }, [onChange]);

  const applyCell = useCallback((col: number, row: number, mode: 'draw' | 'erase', pushUndo: boolean) => {
    const key = `${col},${row}`;
    const has = latestGridRef.current.includes(key);
    if (mode === 'draw' && !has) {
      commit([...latestGridRef.current, key], pushUndo);
    } else if (mode === 'erase' && has) {
      commit(latestGridRef.current.filter((k) => k !== key), pushUndo);
    }
  }, [commit]);

  const undo = useCallback(() => {
    setPast((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      onChange([...last]);
      return prev.slice(0, -1);
    });
  }, [onChange]);

  useEffect(() => {
    const stopPainting = () => {
      if (paintingRef.current) {
        paintingRef.current = false;
        strokeSnapshotRef.current = null;
      }
    };
    window.addEventListener('pointerup', stopPainting);
    window.addEventListener('pointercancel', stopPainting);
    return () => {
      window.removeEventListener('pointerup', stopPainting);
      window.removeEventListener('pointercancel', stopPainting);
    };
  }, []);

  const handlePointerDown = (col: number, row: number, e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setCursor([col, row]);
    paintingRef.current = true;
    const before = [...latestGridRef.current];
    strokeSnapshotRef.current = before;
    setPast((prev) => [...prev.slice(-39), before]);
    applyCell(col, row, tool, false);
  };

  const handlePointerEnter = (col: number, row: number) => {
    if (!paintingRef.current) return;
    setCursor([col, row]);
    applyCell(col, row, tool, false);
  };

  const handleKeyDown = (col: number, row: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      undo();
      return;
    }

    let nextCol = col;
    let nextRow = row;
    let moved = false;

    if (e.key === 'ArrowRight') {
      nextCol = isRtl ? Math.max(0, col - 1) : Math.min(GRID_SIZE - 1, col + 1);
      moved = true;
    } else if (e.key === 'ArrowLeft') {
      nextCol = isRtl ? Math.min(GRID_SIZE - 1, col + 1) : Math.max(0, col - 1);
      moved = true;
    } else if (e.key === 'ArrowDown') {
      nextRow = Math.min(GRID_SIZE - 1, row + 1);
      moved = true;
    } else if (e.key === 'ArrowUp') {
      nextRow = Math.max(0, row - 1);
      moved = true;
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      const key = `${col},${row}`;
      const has = activeSet.has(key);
      if (tool === 'erase') {
        if (has) commit(grid.filter((k) => k !== key), true);
      } else {
        if (has) commit(grid.filter((k) => k !== key), true);
        else commit([...grid, key], true);
      }
      return;
    }

    if (moved) {
      e.preventDefault();
      setCursor([nextCol, nextRow]);
      const target = e.currentTarget.parentElement?.querySelector<HTMLButtonElement>(
        `[data-cell="${nextCol},${nextRow}"]`,
      );
      target?.focus();
    }
  };

  return (
    <div className="kufi-grid" lang={lang} dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="kufi-grid__bar">
        <div className="kufi-grid__tools" role="group" aria-label={t.title}>
          <button
            type="button"
            className={`kufi-btn ${tool === 'draw' ? 'is-active' : ''}`}
            aria-pressed={tool === 'draw'}
            onClick={() => setTool('draw')}
          >
            {t.draw}
          </button>
          <button
            type="button"
            className={`kufi-btn ${tool === 'erase' ? 'is-active' : ''}`}
            aria-pressed={tool === 'erase'}
            onClick={() => setTool('erase')}
          >
            {t.erase}
          </button>
          <button
            type="button"
            className="kufi-btn"
            disabled={past.length === 0}
            onClick={undo}
          >
            {t.undo}
          </button>
          <button
            type="button"
            className="kufi-btn"
            disabled={grid.length === 0}
            onClick={() => commit([], true)}
          >
            {t.clear}
          </button>
          <button
            type="button"
            className="kufi-btn"
            onClick={() => commit(KUFI_SAMPLE, true)}
          >
            {t.sample}
          </button>
        </div>

        <label className="kufi-snap">
          <span>{t.snap}</span>
          <select
            aria-label={t.snap}
            value={snap}
            onChange={(e) => onSnapChange?.(Number(e.target.value))}
          >
            {SNAP_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}px
              </option>
            ))}
          </select>
        </label>
      </div>

      <div
        className="kufi-grid__board"
        role="grid"
        aria-label={t.title}
        style={{ ['--grid-cols' as string]: GRID_SIZE }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, idx) => {
          const row = Math.floor(idx / GRID_SIZE);
          const col = idx % GRID_SIZE;
          const key = `${col},${row}`;
          const filled = activeSet.has(key);
          const isFocus = cursor[0] === col && cursor[1] === row;
          return (
            <button
              key={key}
              type="button"
              role="gridcell"
              data-cell={key}
              aria-selected={filled}
              aria-label={`${col + 1},${row + 1}`}
              tabIndex={isFocus ? 0 : -1}
              className={`kufi-cell ${filled ? 'is-filled' : ''}`}
              onPointerDown={(e) => handlePointerDown(col, row, e)}
              onPointerEnter={() => handlePointerEnter(col, row)}
              onKeyDown={(e) => handleKeyDown(col, row, e)}
              onFocus={() => setCursor([col, row])}
            />
          );
        })}
      </div>

      <div className="kufi-grid__meta">
        <span>{grid.length} {t.cells}</span>
        <span className="kufi-grid__hint">{t.hint}</span>
      </div>
    </div>
  );
}
