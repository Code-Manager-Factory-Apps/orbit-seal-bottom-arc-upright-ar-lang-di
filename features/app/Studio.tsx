import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  defaults,
  seed,
  type Clock,
  type Doc,
  type Editor,
  type Mode,
  type Pair,
  type Preset,
} from '../../shared/model';
import { useProject } from '../../shared/history';
import { download, names, read, remove, reopen, save } from '../../shared/archive';
import { addLocal, families } from '../../shared/fonts';
import { Proof } from '../proof/Proof';
import { Edit, Effects } from '../edit/Edit';
import { Fonts, Inspect } from '../inspect/Inspect';
import { briefCopy, briefs, links } from '../lessons/data';
import statusLedger from '../lessons/status.json';
import type { RoutePath } from './App';

interface StudioProps {
  preset: Preset | null;
  onConsumePreset: () => void;
  onModeChange?: (mode: Mode) => void;
  returnRoute?: RoutePath | null;
  onBackToResource?: () => void;
}

type RailTab = 'edit' | 'effects' | 'brief' | 'archive';
type InspectorTab = 'inspect' | 'fonts';
type ViewMode = 'single' | 'split' | 'overlay';
type DrawerState = 'none' | 'rail' | 'inspector';

type StatusEntry = { status: number | null; date: string; note: string };
const STATUS_MAP = statusLedger as Record<string, StatusEntry>;

const EFFECTS_KEYS = new Set([
  'fx', 'angle', 'radius', 'start', 'bend', 'topRadius', 'bottomRadius',
  'amplitude', 'wavelength', 'phase', 'perspective', 'cylinderRadius',
  'cylinderRotation', 'depth', 'depthAngle', 'light', 'offsetX', 'offsetY',
  'opacity', 'duration', 'hold', 'lineGap', 'view', 'scrub',
]);

const GUIDE_KEYS = ['baseline', 'bounds', 'joins', 'path', 'grid', 'circle'] as const;

const COPY = {
  en: {
    backResource: 'Back to resource',
    modeLabel: 'Practice mode',
    modes: { en: 'English', ar: 'العربية', mix: 'Mixed' },
    blank: 'Blank canvas',
    circularPreset: 'Circular Wordmark',
    scriptLabel: 'Active script',
    scripts: { en: 'English', ar: 'العربية' },
    railTabs: { edit: 'Edit', effects: 'Treatments', brief: 'Brief', archive: 'Save & Export' },
    inspectorTabs: { inspect: 'Glyphs', fonts: 'Fonts' },
    hideInspector: 'Hide inspector',
    showInspector: 'Show inspector',
    mobileEdit: 'Controls',
    mobileInspect: 'Glyphs & Fonts',
    closeDrawer: 'Close',
    viewLabel: 'Comparison view',
    views: { single: 'Single', split: 'Split A / B', overlay: 'Overlay' },
    zoomLabel: 'Zoom',
    zoomReset: 'Fit 100%',
    guidesLabel: 'Guides',
    guides: {
      baseline: 'Baseline',
      bounds: 'Bounds',
      joins: 'Joins',
      path: 'Path',
      grid: 'Grid',
      circle: 'Circle',
    },
    compareLabel: 'Comparison actions',
    pinA: 'Pin as A',
    swapAB: 'Swap A / B',
    markFailure: 'Mark first failure',
    undo: 'Undo',
    redo: 'Redo',
    reset: 'Reset',
    proofA: 'A — Pinned proof',
    proofB: 'B — Working proof',
    failureBadge: 'First failure recorded',
    smallPreview: 'Small-size preview (64 px)',
    sealTitle: 'Featured exercise — The Circular Wordmark',
    sealQuestion: 'Which version preserves the vowel marks, the opening of the A and comfortable space at the rim?',
    sealBlindToggle: 'Hide A / B labels (blind test)',
    sealBlindA: 'Stamp 1',
    sealBlindB: 'Stamp 2',
    sealExampleNote: 'Example critique (for reference, not reader data): At radius 55, the kasra and fatha crowd the outer rim; at radius 75, the counter of A stays open.',
    sealSize64: '64 px',
    sealSize240: '240 px',
    critiqueLabel: 'One-sentence critique',
    critiquePlaceholder: 'Describe what changed or improved after stepping back from failure…',
    saveTitle: 'Save locally',
    savePlaceholder: 'Version name (e.g. Wave crest B-2)',
    saveBtn: 'Save version',
    savedList: 'Saved versions',
    noSaved: 'No saved versions yet.',
    reopenBtn: 'Reopen',
    deleteBtn: 'Delete',
    exportTitle: 'Export & Import',
    exportPng: 'Export PNG sheet',
    exportTxt: 'Export TXT transcript',
    exportJson: 'Export JSON project',
    importJson: 'Import JSON',
    briefTitle: 'Hands-on brief',
    loadBrief: 'Load brief preset',
    localFontPrompt: 'This project references a local font file not bundled in JSON. Reselect the font file on your device to restore its outlines:',
    localFontSelect: 'Choose local font file',
    reducedMotionBanner: 'Reduced motion is enabled — animation stays static; use the scrub slider to inspect frames.',
    sourcesTitle: 'Verified references',
    statusOk: 'Available',
    statusDown: 'Unavailable',
    msgSaved: (n: string) => `Saved “${n}” locally.`,
    msgReopened: (n: string) => `Reopened “${n}”.`,
    msgDeleted: (n: string) => `Deleted “${n}”.`,
    msgExported: (k: string) => `Exported ${k.toUpperCase()} file.`,
    msgImported: 'Imported project JSON.',
    msgLocalFont: (f: string) => `Loaded local font “${f}”.`,
    msgFailure: 'First failure state captured. Undo one step and describe what improved.',
  },
  ar: {
    backResource: 'العودة إلى المرجع',
    modeLabel: 'وضع التدريب',
    modes: { en: 'English', ar: 'العربية', mix: 'ثنائي اللغة' },
    blank: 'لوحة فارغة',
    circularPreset: 'الختم الدائري',
    scriptLabel: 'الخط النشط',
    scripts: { en: 'اللاتيني', ar: 'العربية' },
    railTabs: { edit: 'التحرير', effects: 'المعالجات', brief: 'التطبيق', archive: 'الحفظ والتصدير' },
    inspectorTabs: { inspect: 'المحارف', fonts: 'الخطوط' },
    hideInspector: 'إخفاء الفاحص',
    showInspector: 'إظهار الفاحص',
    mobileEdit: 'أدوات التحرير',
    mobileInspect: 'المحارف والخطوط',
    closeDrawer: 'إغلاق',
    viewLabel: 'عرض المقارنة',
    views: { single: 'مفرد', split: 'مقسوم أ / ب', overlay: 'تراكب' },
    zoomLabel: 'التكبير',
    zoomReset: 'ملاءمة ١٠٠٪',
    guidesLabel: 'الأدلة',
    guides: {
      baseline: 'خط الأساس',
      bounds: 'الحدود',
      joins: 'الوصلات',
      path: 'المسار',
      grid: 'الشبكة',
      circle: 'الدائرة',
    },
    compareLabel: 'أدوات المقارنة',
    pinA: 'تثبيت كنسخة أ',
    swapAB: 'تبديل أ / ب',
    markFailure: 'تحديد أول إخفاق',
    undo: 'تراجع',
    redo: 'إعادة',
    reset: 'إعادة ضبط',
    proofA: 'أ — النسخة المثبتة',
    proofB: 'ب — نسخة العمل',
    failureBadge: 'تم تسجيل أول إخفاق',
    smallPreview: 'معاينة بالحجم الصغير (٦٤ بكسل)',
    sealTitle: 'التمرين الرئيسي — الختم الدائري',
    sealQuestion: 'أيّ نسخة تحافظ على الحركات، وفتحة حرف A، ومساحة مريحة عند الحافة؟',
    sealBlindToggle: 'إخفاء تسميات أ / ب (اختبار أعمى)',
    sealBlindA: 'الختم ١',
    sealBlindB: 'الختم ٢',
    sealExampleNote: 'مثال لنقد تجريبي (للاسترشاد وليس نتيجة قرّاء): عند نصف قطر ٥٥ تزاحم الحركات الحافة؛ وعند ٧٥ تبقى فتحة الحرف واضحة.',
    sealSize64: '٦٤ بكسل',
    sealSize240: '٢٤٠ بكسل',
    critiqueLabel: 'نقد من جملة واحدة',
    critiquePlaceholder: 'صِفي ما تحسّن بعد التراجع خطوة عن نقطة الإخفاق…',
    saveTitle: 'الحفظ المحلي',
    savePlaceholder: 'اسم النسخة (مثال: موجة-٢)',
    saveBtn: 'حفظ النسخة',
    savedList: 'النسخ المحفوظة',
    noSaved: 'لا توجد نسخ محفوظة بعد.',
    reopenBtn: 'فتح',
    deleteBtn: 'حذف',
    exportTitle: 'التصدير والاستيراد',
    exportPng: 'تصدير لوحة PNG',
    exportTxt: 'تصدير نص TXT',
    exportJson: 'تصدير مشروع JSON',
    importJson: 'استيراد JSON',
    briefTitle: 'التطبيق العملي',
    loadBrief: 'تحميل إعداد التطبيق',
    localFontPrompt: 'يعتمد هذا المشروع على ملف خط محلي غير مضمّن في JSON. اختاري ملف الخط من جهازك لاستعادة الأشكال:',
    localFontSelect: 'اختيار ملف خط محلي',
    reducedMotionBanner: 'وضع تقليل الحركة مفعّل — تبقى المعاينة ثابتة؛ استخدمي منزلق التمرير لفحص الإطارات.',
    sourcesTitle: 'مراجع موثّقة',
    statusOk: 'متاح',
    statusDown: 'غير متاح',
    msgSaved: (n: string) => `تم حفظ «${n}» محليًا.`,
    msgReopened: (n: string) => `تم فتح «${n}».`,
    msgDeleted: (n: string) => `تم حذف «${n}».`,
    msgExported: (k: string) => `تم تصدير ملف ${k.toUpperCase()}.`,
    msgImported: 'تم استيراد ملف JSON بنجاح.',
    msgLocalFont: (f: string) => `تم تحميل الخط المحلي «${f}».`,
    msgFailure: 'تم تسجيل حالة الإخفاق الأولى. تراجعي خطوة واحدة وصِفي ما تحسّن.',
  },
};

function formatLinkLabel(key: string): string {
  return key
    .replace(/^(arb|inspect|fonts|impl|lesson)-/, '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function stripGuidesForExport(svg: SVGSVGElement): SVGSVGElement {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.querySelectorAll('.proof-grid, .proof-guide, .proof-bounds, .proof-joins').forEach((el) => el.remove());
  return clone;
}

export function Studio({ preset, onConsumePreset, onModeChange, returnRoute, onBackToResource }: StudioProps) {
  const [mode, setMode] = useState<Mode>(() => preset?.doc.mode ?? 'mix');
  const { pair, edit, load, act, critique, canUndo, canRedo } = useProject(mode);

  const [script, setScript] = useState<'en' | 'ar'>(() => (mode === 'ar' ? 'ar' : 'en'));
  const [clock, setClock] = useState<Clock>({ t: 0, playing: false, loop: true });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  const [view, setView] = useState<ViewMode>('split');
  const [zoom, setZoom] = useState<number>(1);
  const [guides, setGuides] = useState<string[]>([]);
  const [blindSeal, setBlindSeal] = useState<boolean>(false);

  const [railTab, setRailTab] = useState<RailTab>('edit');
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('inspect');
  const [inspectorCollapsed, setInspectorCollapsed] = useState<boolean>(false);
  const [drawer, setDrawer] = useState<DrawerState>('none');

  const [savedNames, setSavedNames] = useState<string[]>([]);
  const [projectName, setProjectName] = useState<string>('');
  const [feedback, setFeedback] = useState<{ kind: 'info' | 'error'; text: string } | null>(null);

  const pendingPresetRef = useRef<Preset | null>(null);
  const caretRef = useRef<{ en: { start: number; end: number }; ar: { start: number; end: number } }>({
    en: { start: 0, end: 0 },
    ar: { start: 0, end: 0 },
  });
  const drawerTriggerRef = useRef<HTMLElement | null>(null);
  const railRef = useRef<HTMLElement | null>(null);
  const inspectorRef = useRef<HTMLElement | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const localFontInputRef = useRef<HTMLInputElement | null>(null);

  const isAr = mode === 'ar';
  const t = isAr ? COPY.ar : COPY.en;

  // Notify App of active mode so <main id="page" lang/dir> and nav label stay synced.
  useEffect(() => {
    onModeChange?.(mode);
  }, [mode, onModeChange]);

  // Listen to prefers-reduced-motion changes.
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setClock((c) => ({ ...c, playing: false }));
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Load saved archive names on mount.
  const refreshArchive = useCallback(async () => {
    try {
      setSavedNames(await names());
    } catch {
      setSavedNames([]);
    }
  }, []);

  useEffect(() => {
    void refreshArchive();
  }, [refreshArchive]);

  // rAF animation clock with easing applied in Proof; disabled in reduced-motion mode.
  useEffect(() => {
    if (pair.b.fx !== 'motion') {
      if (clock.playing) setClock(prev => ({ ...prev, playing: false }));
      return;
    }
    if (!clock.playing || reducedMotion) return;
    let rafId = 0;
    const duration = Math.max(200, Number(pair.b.p.duration ?? defaults.duration ?? 1800));
    const hold = Math.max(0, Number(pair.b.p.hold ?? defaults.hold ?? 500));
    const total = duration + hold;
    let startTime = performance.now() - clock.t * duration;

    const frame = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed <= duration) {
        const nextT = Math.max(0, Math.min(1, elapsed / duration));
        setClock((prev) => (prev.playing ? { ...prev, t: nextT } : prev));
        rafId = requestAnimationFrame(frame);
      } else if (elapsed < total) {
        setClock((prev) => (prev.playing && prev.t !== 1 ? { ...prev, t: 1 } : prev));
        rafId = requestAnimationFrame(frame);
      } else if (clock.loop) {
        startTime = now;
        setClock((prev) => (prev.playing ? { ...prev, t: 0 } : prev));
        rafId = requestAnimationFrame(frame);
      } else {
        setClock({ t: 1, playing: false, loop: false });
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [clock.playing, clock.loop, reducedMotion, pair.b.fx, pair.b.p.duration, pair.b.p.hold]);

  const tick = useCallback((patch: Partial<Clock>) => {
    setClock((prev) => {
      if (reducedMotion && patch.playing) {
        return { ...prev, ...patch, playing: false };
      }
      return { ...prev, ...patch };
    });
  }, [reducedMotion]);

  // Focus a specific control inside rail (even if inside a mobile drawer or another tab).
  const focusControl = useCallback((focusKey: string, targetScript: 'en' | 'ar') => {
    const cleanKey = focusKey.trim();
    if (!cleanKey) return;
    const isEffect = EFFECTS_KEYS.has(cleanKey);
    setRailTab(isEffect ? 'effects' : 'edit');
    if (window.innerWidth <= 960) {
      setDrawer('rail');
    }

    const attemptFocus = () => {
      let id = `ctl-${cleanKey}`;
      if (cleanKey === 'text' && mode === 'mix') {
        id = targetScript === 'ar' ? 'ctl-text-ar' : 'ctl-text-en';
      }
      const container = document.getElementById(id);
      if (!container) return;
      const controls = 'textarea:enabled, input:enabled, select:enabled, button:enabled:not(.ctl-reset), [tabindex="0"]';
      const target = container.querySelector<HTMLElement>('[data-focus-primary="true"]:enabled')
        ?? (container.matches(controls) ? container : container.querySelector<HTMLElement>(controls));
      if (!target && container.getAttribute('aria-busy') === 'true') {
        requestAnimationFrame(attemptFocus);
        return;
      }
      target?.focus();
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(attemptFocus);
    });
  }, [mode]);

  // Consume incoming lesson preset.
  useEffect(() => {
    if (!preset) return;
    pendingPresetRef.current = preset;
    if (preset.doc.mode !== mode) {
      setMode(preset.doc.mode);
    }
  }, [preset, mode]);

  useEffect(() => {
    const p = pendingPresetRef.current;
    if (!p || p.doc.mode !== mode) return;
    pendingPresetRef.current = null;

    const targetScript: 'en' | 'ar' = p.doc.mode === 'ar' || p.focus === 'text-ar' || p.focus === 'ar'
      ? 'ar'
      : 'en';
    setScript(targetScript);

    const aDoc = structuredClone(p.doc);
    const bDoc = structuredClone(p.doc);
    if (p.doc.lesson === 'circular-wordmark' && p.doc.fx === 'seal') {
      aDoc.p = { ...aDoc.p, radius: 55, topRadius: 55, bottomRadius: 55 };
      bDoc.p = { ...bDoc.p, radius: 75, topRadius: 75, bottomRadius: 75 };
    }
    load({ a: aDoc, b: bDoc, critique: '' });
    setGuides([]);
    focusControl(p.focus, targetScript);
    onConsumePreset();
  }, [mode, load, focusControl, onConsumePreset]);

  // Keep script aligned when mode switches to single-script.
  useEffect(() => {
    if (mode === 'en') setScript('en');
    else if (mode === 'ar') setScript('ar');
  }, [mode]);

  // Track caret selection on Edit textareas so Inspect's insert(s) inserts at caret.
  useEffect(() => {
    const updateCaret = (target: EventTarget | null) => {
      if (!(target instanceof HTMLTextAreaElement)) return;
      const key =
        target.id === 'ctl-text-ar' || (target.id === 'ctl-text' && (mode === 'ar' || script === 'ar'))
          ? 'ar'
          : target.id === 'ctl-text-en' || target.id === 'ctl-text'
            ? 'en'
            : null;
      if (!key) return;
      if (mode === 'mix') setScript(key);
      caretRef.current[key] = {
        start: target.selectionStart ?? target.value.length,
        end: target.selectionEnd ?? target.value.length,
      };
    };

    const onEvent = (e: Event) => updateCaret(e.target);
    document.addEventListener('keyup', onEvent, true);
    document.addEventListener('mouseup', onEvent, true);
    document.addEventListener('input', onEvent, true);
    document.addEventListener('focus', onEvent, true);
    return () => {
      document.removeEventListener('keyup', onEvent, true);
      document.removeEventListener('mouseup', onEvent, true);
      document.removeEventListener('input', onEvent, true);
      document.removeEventListener('focus', onEvent, true);
    };
  }, [mode, script]);

  // Keyboard Escape closes mobile bottom-sheet drawers and restores focus.
  useEffect(() => {
    if (drawer === 'none') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDrawer('none');
        drawerTriggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawer]);

  const openDrawer = (next: DrawerState, trigger: HTMLElement | null) => {
    drawerTriggerRef.current = trigger;
    setDrawer(next);
    requestAnimationFrame(() => {
      const target = next === 'rail' ? railRef.current : inspectorRef.current;
      target?.querySelector<HTMLElement>('button, input, select, textarea, [tabindex]:not([tabindex="-1"])')?.focus();
    });
  };

  const closeDrawer = () => {
    setDrawer('none');
    drawerTriggerRef.current?.focus();
  };

  const insertAtCaret = useCallback((snippet: string) => {
    const activeScript: 'en' | 'ar' = mode === 'mix' ? script : mode;
    const currentText = pair.b[activeScript].text;
    const { start, end } = caretRef.current[activeScript];
    const safeStart = Math.max(0, Math.min(start, currentText.length));
    const safeEnd = Math.max(safeStart, Math.min(end, currentText.length));
    const nextText = currentText.slice(0, safeStart) + snippet + currentText.slice(safeEnd);
    const nextPos = safeStart + snippet.length;
    caretRef.current[activeScript] = { start: nextPos, end: nextPos };

    edit({ [activeScript]: { ...pair.b[activeScript], text: nextText } });

    requestAnimationFrame(() => {
      const fieldId = mode === 'mix' ? (activeScript === 'ar' ? 'ctl-text-ar' : 'ctl-text-en') : 'ctl-text';
      const el = document.getElementById(fieldId);
      if (el instanceof HTMLTextAreaElement) {
        el.setSelectionRange(nextPos, nextPos);
      }
    });
  }, [mode, script, pair.b, edit]);

  const toggleGuide = (g: string) => {
    setGuides((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));
  };

  const preview = useCallback((d: Doc) => <Proof d={d} t={d.fx === 'motion' ? 1 : 0} />, []);

  const sources = useCallback((group: 'arb' | 'inspect' | 'fonts') => {
    const entries = Object.entries(links).filter(([k]) => k.startsWith(`${group}-`));
    if (!entries.length) return null;
    return (
      <div className="studio-sources">
        <h4 className="studio-sources-title">{t.sourcesTitle}</h4>
        <ul className="studio-sources-list">
          {entries.map(([key, url]) => {
            const st = STATUS_MAP[url];
            const ok = st?.status !== null && st?.status >= 200 && st?.status < 400;
            return (
              <li key={key} className="studio-source-item">
                <a href={url} target="_blank" rel="noopener noreferrer" className="studio-source-link">
                  {formatLinkLabel(key)}
                </a>
                {st && (
                  <span className={`studio-source-status ${ok ? 'is-ok' : 'is-down'}`} title={st.note}>
                    {ok ? `${t.statusOk} (${st.status})` : `${t.statusDown}${st.status ? ` (${st.status})` : ''}`} · {st.date}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    );
  }, [t.sourcesTitle, t.statusOk, t.statusDown]);

  const editor: Editor & {
    preview: (d: Doc) => React.ReactNode;
    sources: (group: 'arb' | 'inspect' | 'fonts') => React.ReactNode;
  } = useMemo(() => ({
    d: pair.b,
    set: edit,
    script, setScript,
    insert: insertAtCaret,
    clock,
    tick,
    preview,
    sources,
  }), [pair.b, edit, script, insertAtCaret, clock, tick, preview, sources]);

  // Detect any local font placeholder that needs user re-selection after JSON import or reopen.
  const missingLocalFonts = useMemo(() => {
    const known = new Set(families.map((f) => f.name));
    const missing = new Set<string>();
    for (const doc of [pair.a, pair.b, ...(pair.failure ? [pair.failure] : [])]) {
      for (const s of ['en', 'ar'] as const) {
        const fontName = doc[s].font;
        if (fontName && (fontName.startsWith('Local font') || !known.has(fontName))) {
          missing.add(fontName);
        }
      }
    }
    return [...missing];
  }, [pair.a, pair.b, pair.failure]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const cleaned = projectName.trim();
      await save(cleaned, pair);
      setProjectName('');
      await refreshArchive();
      setFeedback({ kind: 'info', text: t.msgSaved(cleaned) });
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleReopen = async (name: string) => {
    try {
      const loaded = await reopen(name);
      if (loaded.b.mode !== mode) setMode(loaded.b.mode);
      load(loaded);
      setFeedback({ kind: 'info', text: t.msgReopened(name) });
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleDelete = async (name: string) => {
    try {
      await remove(name);
      await refreshArchive();
      setFeedback({ kind: 'info', text: t.msgDeleted(name) });
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleExport = async (kind: 'png' | 'txt' | 'json') => {
    try {
      if (kind === 'png') {
        const svgA = document.querySelector<SVGSVGElement>('#proof-a svg');
        const svgB = document.querySelector<SVGSVGElement>('#proof-b svg');
        const svgs = [svgA, svgB]
          .filter((el): el is SVGSVGElement => !!el)
          .map(stripGuidesForExport);
        await download('png', pair, svgs);
      } else {
        await download(kind, pair);
      }
      setFeedback({ kind: 'info', text: t.msgExported(kind) });
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = await read(file);
      if (imported.b.mode !== mode) setMode(imported.b.mode);
      load(imported);
      setFeedback({ kind: 'info', text: t.msgImported });
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : String(err) });
    }
  };

  const handleReselectLocalFont = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const missing = missingLocalFonts[0];
      const restored = structuredClone(pair);
      const docs = [restored.a, restored.b, ...(restored.failure ? [restored.failure] : [])];
      const target = docs.some(doc => doc[script].font === missing) ? script : script === 'ar' ? 'en' : 'ar';
      const familyName = await addLocal(file, target);
      for (const doc of docs) {
        if (doc[target].font === missing) doc[target].font = familyName;
      }
      load(restored);
      setFeedback({ kind: 'info', text: t.msgLocalFont(familyName) });
    } catch (err) {
      setFeedback({ kind: 'error', text: err instanceof Error ? err.message : String(err) });
    }
  };

  const isSeal = pair.b.fx === 'seal';
  const activeBrief = briefs[mode];
  const activeBriefLines = briefCopy[mode] ?? [];

  return (
    <div className="studio" data-mode={mode} data-view={view} data-inspector-collapsed={inspectorCollapsed ? 'true' : 'false'}>
      {/* Top Studio Bar */}
      <div className="studio-toolbar">
        <div className="studio-toolbar-group">
          {returnRoute && onBackToResource && (
            <button type="button" className="studio-btn studio-btn-back" onClick={onBackToResource}>
              {t.backResource}
            </button>
          )}

          <div className="studio-seg" role="group" aria-label={t.modeLabel}>
            {(['en', 'ar', 'mix'] as Mode[]).map((m) => (
              <button
                key={m}
                type="button"
                className={`studio-seg-btn ${mode === m ? 'active' : ''}`}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
              >
                {t.modes[m]}
              </button>
            ))}
          </div>

          {mode === 'mix' && (
            <div className="studio-seg" role="group" aria-label={t.scriptLabel}>
              {(['en', 'ar'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`studio-seg-btn ${script === s ? 'active' : ''}`}
                  aria-pressed={script === s}
                  onClick={() => setScript(s)}
                >
                  {t.scripts[s]}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            className="studio-btn"
            onClick={() => load(seed(mode, true))}
          >
            {t.blank}
          </button>

          <button
            type="button"
            className="studio-btn"
            onClick={() => load(seed(mode, false))}
          >
            {t.circularPreset}
          </button>
        </div>

        <div className="studio-toolbar-group">
          <div className="studio-seg" role="group" aria-label={t.viewLabel}>
            {(['single', 'split', 'overlay'] as ViewMode[]).map((v) => (
              <button
                key={v}
                type="button"
                className={`studio-seg-btn ${view === v ? 'active' : ''}`}
                aria-pressed={view === v}
                onClick={() => setView(v)}
              >
                {t.views[v]}
              </button>
            ))}
          </div>

          <div className="studio-zoom" role="group" aria-label={t.zoomLabel}>
            <label htmlFor="studio-zoom-range" className="sr-only">{t.zoomLabel}</label>
            <input
              id="studio-zoom-range"
              type="range"
              min="0.5"
              max="2.5"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
            <span className="studio-zoom-val">{Math.round(zoom * 100)}%</span>
            <button type="button" className="studio-btn-mini" onClick={() => setZoom(1)}>
              {t.zoomReset}
            </button>
          </div>

          <button
            type="button"
            className="studio-btn studio-inspector-toggle"
            aria-expanded={!inspectorCollapsed}
            onClick={() => setInspectorCollapsed((c) => !c)}
          >
            {inspectorCollapsed ? t.showInspector : t.hideInspector}
          </button>
        </div>
      </div>

      {/* Feedback & Warnings */}
      {feedback && (
        <div
          className={`studio-feedback ${feedback.kind === 'error' ? 'is-error' : ''}`}
          role="status"
          aria-live="polite"
        >
          <span>{feedback.text}</span>
          <button type="button" className="studio-btn-mini" onClick={() => setFeedback(null)} aria-label={t.closeDrawer}>
            ×
          </button>
        </div>
      )}

      {missingLocalFonts.length > 0 && (
        <div className="studio-feedback" role="status" aria-live="polite">
          <span>{t.localFontPrompt} ({missingLocalFonts[0]})</span>
          <button
            type="button"
            className="studio-btn-mini"
            onClick={() => localFontInputRef.current?.click()}
          >
            {t.localFontSelect}
          </button>
          <input
            ref={localFontInputRef}
            type="file"
            accept=".ttf,.otf"
            className="sr-only"
            onChange={handleReselectLocalFont}
          />
        </div>
      )}

      {reducedMotion && pair.b.fx === 'motion' && (
        <div className="studio-feedback" role="status">
          <span>{t.reducedMotionBanner}</span>
        </div>
      )}

      {/* Main 3-Column Studio Grid */}
      <div className="studio-workspace">
        {/* Mobile Drawer Backdrop */}
        {drawer !== 'none' && (
          <div className="drawer-backdrop" onClick={closeDrawer} aria-hidden="true" />
        )}

        {/* Left Control Rail */}
        <aside
          ref={railRef}
          className={`rail ${drawer === 'rail' ? 'is-open' : ''}`}
          aria-label={t.mobileEdit}
          role={drawer === 'rail' ? 'dialog' : undefined}
          aria-modal={drawer === 'rail' ? 'true' : undefined}
        >
          <div className="panel-head">
            <div className="panel-tabs" role="tablist">
              {(['edit', 'effects', 'brief', 'archive'] as RailTab[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={railTab === tab}
                  className={`panel-tab ${railTab === tab ? 'active' : ''}`}
                  onClick={() => setRailTab(tab)}
                >
                  {t.railTabs[tab]}
                </button>
              ))}
            </div>
            {drawer === 'rail' && (
              <button type="button" className="studio-btn-mini drawer-close" onClick={closeDrawer}>
                {t.closeDrawer}
              </button>
            )}
          </div>

          <div className="panel-body">
            {railTab === 'edit' && <Edit {...editor} />}
            {railTab === 'effects' && <Effects {...editor} />}
            {railTab === 'brief' && (
              <section className="studio-brief">
                <h3>{t.briefTitle}</h3>
                {activeBriefLines.map((line, i) => (
                  <p key={i} className="studio-brief-line">{line}</p>
                ))}
                {activeBrief && (
                  <button
                    type="button"
                    className="studio-btn studio-btn-primary"
                    onClick={() => {
                      const doc = structuredClone(activeBrief.doc);
                      load({ a: doc, b: structuredClone(doc), critique: '' });
                      focusControl(activeBrief.focus, doc.mode === 'ar' ? 'ar' : 'en');
                    }}
                  >
                    {t.loadBrief}
                  </button>
                )}
              </section>
            )}
            {railTab === 'archive' && (
              <section className="studio-archive">
                <div className="field">
                  <label htmlFor="studio-critique">{t.critiqueLabel}</label>
                  <textarea
                    id="studio-critique"
                    rows={3}
                    value={pair.critique}
                    placeholder={t.critiquePlaceholder}
                    onChange={(e) => critique(e.target.value)}
                  />
                </div>

                <form className="studio-save-form" onSubmit={handleSave}>
                  <label htmlFor="studio-save-name">{t.saveTitle}</label>
                  <div className="row">
                    <input
                      id="studio-save-name"
                      type="text"
                      value={projectName}
                      placeholder={t.savePlaceholder}
                      onChange={(e) => setProjectName(e.target.value)}
                    />
                    <button type="submit" className="studio-btn studio-btn-primary">{t.saveBtn}</button>
                  </div>
                </form>

                <div className="studio-saved-list">
                  <h4>{t.savedList}</h4>
                  {savedNames.length === 0 ? (
                    <p className="studio-muted">{t.noSaved}</p>
                  ) : (
                    <ul>
                      {savedNames.map((n) => (
                        <li key={n} className="studio-saved-item">
                          <span className="studio-saved-name">{n}</span>
                          <div className="row">
                            <button type="button" className="studio-btn-mini" onClick={() => void handleReopen(n)}>
                              {t.reopenBtn}
                            </button>
                            <button type="button" className="studio-btn-mini" onClick={() => void handleDelete(n)}>
                              {t.deleteBtn}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="studio-export-group">
                  <h4>{t.exportTitle}</h4>
                  <div className="studio-export-actions">
                    <button type="button" className="studio-btn" onClick={() => void handleExport('png')}>
                      {t.exportPng}
                    </button>
                    <button type="button" className="studio-btn" onClick={() => void handleExport('txt')}>
                      {t.exportTxt}
                    </button>
                    <button type="button" className="studio-btn" onClick={() => void handleExport('json')}>
                      {t.exportJson}
                    </button>
                    <button type="button" className="studio-btn" onClick={() => importInputRef.current?.click()}>
                      {t.importJson}
                    </button>
                    <input
                      ref={importInputRef}
                      type="file"
                      accept=".json,application/json"
                      className="sr-only"
                      onChange={handleImportJson}
                    />
                  </div>
                </div>
              </section>
            )}
          </div>
        </aside>

        {/* Center Dominant Proof Stage */}
        <section className="proof-stage" aria-label={t.viewLabel}>
          <div className="stage-controls">
            <div className="stage-compare" role="group" aria-label={t.compareLabel}>
              <button type="button" className="studio-btn" onClick={() => act('pin')}>{t.pinA}</button>
              <button type="button" className="studio-btn" onClick={() => act('swap')}>{t.swapAB}</button>
              <button
                type="button"
                className="studio-btn"
                onClick={() => {
                  act('fail');
                  setFeedback({ kind: 'info', text: t.msgFailure });
                }}
              >
                {t.markFailure}
              </button>
              <button type="button" className="studio-btn" disabled={!canUndo} onClick={() => act('undo')}>
                {t.undo}
              </button>
              <button type="button" className="studio-btn" disabled={!canRedo} onClick={() => act('redo')}>
                {t.redo}
              </button>
              <button type="button" className="studio-btn" onClick={() => act('reset')}>{t.reset}</button>
            </div>

            <div className="stage-guides" role="group" aria-label={t.guidesLabel}>
              {GUIDE_KEYS.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`studio-chip ${guides.includes(g) ? 'active' : ''}`}
                  aria-pressed={guides.includes(g)}
                  onClick={() => toggleGuide(g)}
                >
                  {t.guides[g]}
                </button>
              ))}
            </div>
          </div>

          {pair.failure && (
            <div className="stage-failure-bar" role="status">
              <span>
                {t.failureBadge} — {pair.failure.fx} (radius {pair.failure.p.radius ?? defaults.radius}, angle {pair.failure.p.angle ?? 0}°)
              </span>
            </div>
          )}

          {/* Proof Viewport */}
          <div className={`proof-grid-stage view-${view}`}>
            {view !== 'single' ? (
              <figure id="proof-a" className="proof-card">
                <figcaption className="proof-caption">
                  {blindSeal && isSeal ? t.sealBlindA : t.proofA}
                </figcaption>
                <div className="proof-zoom-frame" style={{ transform: `scale(${zoom})` }}>
                  <Proof d={pair.a} t={0} guides={guides} />
                </div>
              </figure>
            ) : (
              /* Offscreen A keeps PNG comparison export working in single view */
              <div id="proof-a" className="sr-only" aria-hidden="true">
                <Proof d={pair.a} t={0} guides={[]} />
              </div>
            )}

            <figure id="proof-b" className="proof-card">
              <figcaption className="proof-caption">
                {blindSeal && isSeal ? t.sealBlindB : t.proofB}
              </figcaption>
              <div className="proof-zoom-frame" style={{ transform: `scale(${zoom})` }}>
                <Proof d={pair.b} t={pair.b.fx === 'motion' ? clock.t : 0} guides={guides} />
              </div>
            </figure>
          </div>

          {/* Small-size preview (64px) & Featured Circular Wordmark Exercise (64px + 240px) */}
          {isSeal ? (
            <section className="seal-exercise" aria-label={t.sealTitle}>
              <div className="seal-head">
                <div>
                  <h3>{t.sealTitle}</h3>
                  <p className="seal-question">{t.sealQuestion}</p>
                </div>
                <label className="seal-blind-toggle">
                  <input
                    type="checkbox"
                    checked={blindSeal}
                    onChange={(e) => setBlindSeal(e.target.checked)}
                  />
                  <span>{t.sealBlindToggle}</span>
                </label>
              </div>

              <div className="seal-stamps">
                <div className="seal-pair-row">
                  <div className="seal-stamp" data-size="64">
                    <span className="seal-label">{blindSeal ? t.sealBlindA : `${t.proofA} · ${t.sealSize64}`}</span>
                    <div className="seal-box seal-64">
                      <Proof d={pair.a} />
                    </div>
                  </div>
                  <div className="seal-stamp" data-size="64">
                    <span className="seal-label">{blindSeal ? t.sealBlindB : `${t.proofB} · ${t.sealSize64}`}</span>
                    <div className="seal-box seal-64">
                      <Proof d={pair.b} />
                    </div>
                  </div>
                </div>

                <div className="seal-pair-row">
                  <div className="seal-stamp" data-size="240">
                    <span className="seal-label">{blindSeal ? t.sealBlindA : `${t.proofA} · ${t.sealSize240}`}</span>
                    <div className="seal-box seal-240">
                      <Proof d={pair.a} />
                    </div>
                  </div>
                  <div className="seal-stamp" data-size="240">
                    <span className="seal-label">{blindSeal ? t.sealBlindB : `${t.proofB} · ${t.sealSize240}`}</span>
                    <div className="seal-box seal-240">
                      <Proof d={pair.b} />
                    </div>
                  </div>
                </div>
              </div>

              <p className="seal-example-note">{t.sealExampleNote}</p>
            </section>
          ) : (
            <div className="small-preview-strip">
              <span className="small-preview-label">{t.smallPreview}</span>
              <div className="small-preview-box">
                <Proof d={pair.b} t={pair.b.fx === 'motion' ? clock.t : 0} />
              </div>
            </div>
          )}
        </section>

        {/* Right Collapsible Inspector */}
        {!inspectorCollapsed && (
          <aside
            ref={inspectorRef}
            className={`inspector ${drawer === 'inspector' ? 'is-open' : ''}`}
            aria-label={t.mobileInspect}
            role={drawer === 'inspector' ? 'dialog' : undefined}
            aria-modal={drawer === 'inspector' ? 'true' : undefined}
          >
            <div className="panel-head">
              <div className="panel-tabs" role="tablist">
                {(['inspect', 'fonts'] as InspectorTab[]).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={inspectorTab === tab}
                    className={`panel-tab ${inspectorTab === tab ? 'active' : ''}`}
                    onClick={() => setInspectorTab(tab)}
                  >
                    {t.inspectorTabs[tab]}
                  </button>
                ))}
              </div>
              {drawer === 'inspector' && (
                <button type="button" className="studio-btn-mini drawer-close" onClick={closeDrawer}>
                  {t.closeDrawer}
                </button>
              )}
            </div>

            <div className="panel-body">
              {inspectorTab === 'inspect' && <Inspect {...editor} />}
              {inspectorTab === 'fonts' && <Fonts {...editor} />}
            </div>
          </aside>
        )}
      </div>

      {/* Mobile Bottom Sheet Trigger Bar (<= 960px) */}
      <div className="mobile-dock">
        <button
          type="button"
          className={`studio-btn ${drawer === 'rail' ? 'active' : ''}`}
          onClick={(e) => openDrawer('rail', e.currentTarget)}
        >
          {t.mobileEdit}
        </button>
        <button
          type="button"
          className={`studio-btn ${drawer === 'inspector' ? 'active' : ''}`}
          onClick={(e) => {
            setInspectorCollapsed(false);
            openDrawer('inspector', e.currentTarget);
          }}
        >
          {t.mobileInspect}
        </button>
      </div>
    </div>
  );
}
