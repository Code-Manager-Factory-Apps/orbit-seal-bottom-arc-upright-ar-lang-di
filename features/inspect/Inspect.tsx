import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Doc, Editor, Map as NumMap } from '../../shared/model';
import { addLocal, families, shape, type Family, type Shape } from '../../shared/fonts';
import { codePointsOf, searchUnicode, TRAYS, type TrayId, type UnicodeEntry } from './trays';
import './inspect.css';

export type InspectProps = Editor & {
  preview?: (d: Doc) => React.ReactNode;
  sources?: (group: 'arb' | 'inspect' | 'fonts') => React.ReactNode;
};

interface BookmarkState {
  fonts: string[];
  designers: string[];
}

const BOOKMARK_KEY = 'orbit:font-bookmarks';

const ARBFONTS_FALLBACK = [
  { label: 'ArbFonts | عرب فونتس', url: 'https://arbfonts.com/' },
  { label: 'النسخ', url: 'https://arbfonts.com/naskh-arabic-fonts' },
  { label: 'الكوفي', url: 'https://arbfonts.com/kufi-arabic-fonts' },
  { label: 'الرقعة', url: 'https://arbfonts.com/ruqaa-arabic-fonts' },
  { label: 'الثلث', url: 'https://arbfonts.com/arabic-thuluth-fonts' },
  { label: 'الديواني', url: 'https://arbfonts.com/diwany-arabic-fonts' },
  { label: 'المغربي', url: 'https://arbfonts.com/arabic-fonts-magrebi' },
];

const INSPECT_FALLBACK_LINKS = [
  { label: 'Glyph Inspector (opentype.js)', url: 'https://opentype.js.org/glyph-inspector.html' },
  { label: 'OpenType Registered Features', url: 'https://learn.microsoft.com/en-us/typography/opentype/spec/featurelist' },
  { label: 'Unicode Arabic (0600)', url: 'https://www.unicode.org/Public/18.0.0/charts/nameslist/0600/' },
  { label: 'Unicode General Punctuation (2000)', url: 'https://www.unicode.org/Public/18.0.0/charts/nameslist/2000/' },
];

const OPTIONAL_FEATURES: { tag: string; labelEn: string; labelAr: string }[] = [
  { tag: 'liga', labelEn: 'Standard Ligatures (liga)', labelAr: 'الوصلات القياسية (liga)' },
  { tag: 'dlig', labelEn: 'Discretionary Ligatures (dlig)', labelAr: 'الوصلات الاختيارية (dlig)' },
  { tag: 'calt', labelEn: 'Contextual Alternates (calt)', labelAr: 'البدائل السياقية (calt)' },
  { tag: 'tnum', labelEn: 'Tabular Figures (tnum)', labelAr: 'أرقام جدولية (tnum)' },
  { tag: 'pnum', labelEn: 'Proportional Figures (pnum)', labelAr: 'أرقام نسبية (pnum)' },
  { tag: 'onum', labelEn: 'Oldstyle Figures (onum)', labelAr: 'أرقام نصية (onum)' },
  { tag: 'frac', labelEn: 'Fractions (frac)', labelAr: 'كسور (frac)' },
  { tag: 'smcp', labelEn: 'Small Caps (smcp)', labelAr: 'حروف استهلالية صغيرة (smcp)' },
  { tag: 'zero', labelEn: 'Slashed Zero (zero)', labelAr: 'صفر مشطوب (zero)' },
  { tag: 'ss01', labelEn: 'Stylistic Set 1 (ss01)', labelAr: 'مجموعة أسلوبية ١ (ss01)' },
];

const REQUIRED_ARABIC_TAGS = ['ccmp', 'locl', 'isol', 'init', 'medi', 'fina', 'rlig', 'mark', 'mkmk'];

function loadBookmarks(): BookmarkState {
  try {
    const raw = typeof window !== 'undefined' ? window.localStorage.getItem(BOOKMARK_KEY) : null;
    if (!raw) return { fonts: [], designers: [] };
    const parsed = JSON.parse(raw) as Partial<BookmarkState>;
    return {
      fonts: Array.isArray(parsed.fonts) ? parsed.fonts : [],
      designers: Array.isArray(parsed.designers) ? parsed.designers : [],
    };
  } catch {
    return { fonts: [], designers: [] };
  }
}

function saveBookmarks(next: BookmarkState): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
    }
  } catch {
    // Ignore storage quota / restricted environment errors
  }
}

function ShapedSvg({
  result,
  fontSize = 36,
  height = 56,
  highlightCluster,
  label,
}: {
  result: Shape | null;
  fontSize?: number;
  height?: number;
  highlightCluster?: number;
  label: string;
}) {
  if (!result || result.glyphs.length === 0) {
    return <span className="inspect-empty-svg">{label}</span>;
  }

  const padX = 8;
  const width = Math.max(40, Math.ceil(result.width + padX * 2));
  const baselineY = Math.round(height * 0.68);

  return (
    <svg
      className="inspect-shape-svg"
      viewBox={`0 0 ${width} ${height}`}
      height={height}
      role="img"
      aria-label={label}
    >
      <line x1={0} y1={baselineY} x2={width} y2={baselineY} className="inspect-baseline" />
      {result.glyphs.map((g, idx) => {
        const isHi = highlightCluster !== undefined && g.cluster === highlightCluster;
        return (
          <g
            key={`${g.id}-${g.cluster}-${idx}`}
            transform={`translate(${padX + g.x}, ${baselineY + g.y})`}
            className={isHi ? 'inspect-glyph-hi' : 'inspect-glyph'}
          >
            {g.path ? <path d={g.path} /> : null}
          </g>
        );
      })}
      <text x={padX} y={baselineY} className="sr-only">
        {label}
      </text>
    </svg>
  );
}

function LazyFontPreview({
  family,
  previewText,
  weight,
  isArMode,
}: {
  family: Family;
  previewText: string;
  weight: number;
  isArMode: boolean;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');
  const [shaped, setShaped] = useState<Shape | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible || !hostRef.current || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: '120px' },
    );
    obs.observe(hostRef.current);
    return () => obs.disconnect();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    setLoading(true);
    shape(
      {
        text: previewText,
        font: family.name,
        size: 30,
        weight: family.weights.includes(weight) ? weight : (family.weights[0] ?? 400),
        width: 100,
        leading: 1.25,
        baseline: 0,
        tracking: 0,
        pairs: {},
        axes: {},
        features: {},
      },
      family.script,
    )
      .then((res) => {
        if (!cancelled) setShaped(res);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [visible, family.name, family.script, family.weights, previewText, weight]);

  return (
    <div ref={hostRef} className="font-preview-box" dir={family.script === 'ar' ? 'rtl' : 'ltr'} lang={family.script}>
      {!visible ? (
        <span className="font-preview-placeholder">
          {isArMode ? 'معاينة عند التمرير…' : 'Preview loads on scroll…'}
        </span>
      ) : loading && !shaped ? (
        <span className="font-preview-placeholder">{isArMode ? 'جارٍ التشكيل…' : 'Shaping…'}</span>
      ) : shaped && shaped.glyphs.length > 0 ? (
        <ShapedSvg result={shaped} fontSize={30} height={48} label={previewText} />
      ) : (
        <bdi className="font-preview-fallback" style={{ fontFamily: `"${family.name}", sans-serif` }}>
          {previewText}
        </bdi>
      )}
    </div>
  );
}

export function Fonts(props: InspectProps) {
  const { d, set, script, sources } = props;
  const isAr = d.mode === 'ar';

  const [scriptFilter, setScriptFilter] = useState<'all' | 'en' | 'ar'>('all');
  const [styleFilter, setStyleFilter] = useState<string>('all');
  const [axisFilter, setAxisFilter] = useState<string>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkState>(() => loadBookmarks());
  const [localMsg, setLocalMsg] = useState<string>('');
  const [localErr, setLocalErr] = useState<string>('');
  const [, setCatalogTick] = useState(0);





  const stylesList = useMemo(() => {
    const setStyles = new Set(families.map((f) => f.style));
    return ['all', ...Array.from(setStyles)];
  }, [families.length]);

  const filteredFamilies = useMemo(() => {
    return families.filter((f) => {
      if (scriptFilter !== 'all' && f.script !== scriptFilter) return false;
      if (styleFilter !== 'all' && f.style !== styleFilter) return false;
      if (axisFilter === 'variable' && Object.keys(f.axes).length === 0) return false;
      if (axisFilter === 'static' && Object.keys(f.axes).length > 0) return false;
      if (axisFilter !== 'all' && axisFilter !== 'variable' && axisFilter !== 'static' && !(axisFilter in f.axes)) {
        return false;
      }
      if (bookmarkedOnly) {
        const hasFont = bookmarks.fonts.includes(f.name);
        const hasDesigner = bookmarks.designers.includes(f.designer);
        if (!hasFont && !hasDesigner) return false;
      }
      return true;
    });
  }, [scriptFilter, styleFilter, axisFilter, bookmarkedOnly, bookmarks, families.length]);

  function toggleFontBookmark(name: string) {
    const nextFonts = bookmarks.fonts.includes(name)
      ? bookmarks.fonts.filter((x) => x !== name)
      : [...bookmarks.fonts, name];
    const next = { ...bookmarks, fonts: nextFonts };
    setBookmarks(next);
    saveBookmarks(next);
  }

  function toggleDesignerBookmark(designer: string) {
    const nextDesigners = bookmarks.designers.includes(designer)
      ? bookmarks.designers.filter((x) => x !== designer)
      : [...bookmarks.designers, designer];
    const next = { ...bookmarks, designers: nextDesigners };
    setBookmarks(next);
    saveBookmarks(next);
  }

  async function handleLocalFile(file: File | undefined, targetScript: 'en' | 'ar') {
    if (!file) return;
    setLocalErr('');
    setLocalMsg('');
    try {
      const ref = await addLocal(file, targetScript);
      setCatalogTick((t) => t + 1);
      set({ [targetScript]: { ...d[targetScript], font: ref } });
      setLocalMsg(
        isAr
          ? `تم تحميل الخط المحلي «${ref}» على هذا الجهاز فقط.`
          : `Loaded private local font "${ref}" on this device only.`,
      );
    } catch (err) {
      setLocalErr(err instanceof Error ? err.message : String(err));
    }
  }

  function applyFamily(family: Family) {
    const target = d.mode === 'mix' ? family.script : d.mode === 'ar' ? 'ar' : 'en';
    set({ [target]: { ...d[target], font: family.name } });
  }

  return (
    <section
      className="fonts-drawer"
      lang={isAr ? 'ar' : 'en'}
      dir={isAr ? 'rtl' : 'ltr'}
      aria-label={isAr ? 'مكتبة الخطوط' : 'Font Drawer'}
    >
      <header className="inspect-head">
        <h3>{isAr ? 'الخطوط والتراخيص' : 'Fonts & Licensing'}</h3>
        <p className="inspect-sub">
          {isAr
            ? 'معاينات فورية بنصّك، مع تصفية حسب النظام والأسلوب والمحاور.'
            : 'Lazy own-text previews with script, style, axis filters and local bookmarks.'}
        </p>
      </header>

      <div className="fonts-filters" role="group" aria-label={isAr ? 'تصفية الخطوط' : 'Filter fonts'}>
        <label className="field">
          <span>{isAr ? 'النظام' : 'Script'}</span>
          <select value={scriptFilter} onChange={(e) => setScriptFilter(e.target.value as 'all' | 'en' | 'ar')}>
            <option value="all">{isAr ? 'الكل' : 'All'}</option>
            <option value="en">{isAr ? 'لاتيني (EN)' : 'English (EN)'}</option>
            <option value="ar">{isAr ? 'عربي (AR)' : 'Arabic (AR)'}</option>
          </select>
        </label>

        <label className="field">
          <span>{isAr ? 'الأسلوب' : 'Style'}</span>
          <select value={styleFilter} onChange={(e) => setStyleFilter(e.target.value)}>
            {stylesList.map((st) => (
              <option key={st} value={st}>
                {st === 'all' ? (isAr ? 'الكل' : 'All') : st}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>{isAr ? 'المحاور' : 'Axes'}</span>
          <select value={axisFilter} onChange={(e) => setAxisFilter(e.target.value)}>
            <option value="all">{isAr ? 'الكل' : 'All'}</option>
            <option value="variable">{isAr ? 'متغيّر' : 'Variable'}</option>
            <option value="static">{isAr ? 'ثابت' : 'Static'}</option>
            <option value="wght">wght</option>
            <option value="opsz">opsz</option>
            <option value="wdth">wdth</option>
            <option value="slnt">slnt</option>
          </select>
        </label>
      </div>

      <div className="row fonts-toolbar">
        <button
          type="button"
          className={`inspect-chip ${bookmarkedOnly ? 'active' : ''}`}
          aria-pressed={bookmarkedOnly}
          onClick={() => setBookmarkedOnly((v) => !v)}
        >
          {isAr ? '★ المفضلة فقط' : '★ Bookmarked only'} ({bookmarks.fonts.length + bookmarks.designers.length})
        </button>

        <label className="inspect-file-btn">
          {isAr ? '+ خط محلي خاص (.ttf/.otf)' : '+ Private local font (.ttf/.otf)'}
          <input
            type="file"
            accept=".ttf,.otf"
            className="sr-only"
            onChange={(e) => {
              void handleLocalFile(e.target.files?.[0], script);
              e.currentTarget.value = '';
            }}
          />
        </label>
      </div>

      <p className="inspect-privacy">
        {isAr
          ? 'تبقى الخطوط المحلية الخاصة على جهازك ولا تُضمّن في التصدير.'
          : 'Private local font files stay on your device and are never bundled in exports.'}
      </p>

      {localMsg && <p className="inspect-status-ok">{localMsg}</p>}
      {localErr && (
        <p className="inspect-status-err" role="alert">
          {localErr}
        </p>
      )}

      <ul className="fonts-list">
        {filteredFamilies.map((f) => {
          const isCurrent = d.en.font === f.name || d.ar.font === f.name;
          const isFontSaved = bookmarks.fonts.includes(f.name);
          const isDesignerSaved = bookmarks.designers.includes(f.designer);
          const previewText =
            (f.script === 'ar' ? d.ar.text : d.en.text) ||
            d.inline ||
            (f.script === 'ar' ? 'مَوْجَة' : 'WAVE');
          const axisNames = Object.keys(f.axes);
          const isLocal = f.style === 'private-local';
          const canEmbed = isLocal || f.files.length > 0;

          return (
            <li key={f.name} className={`font-card ${isCurrent ? 'active' : ''}`}>
              <div className="font-card-top">
                <div>
                  <strong>{f.name}</strong>
                  <span className="font-meta">
                    {f.script.toUpperCase()} · {f.style}
                    {axisNames.length > 0 ? ` · [${axisNames.join(', ')}]` : ''}
                  </span>
                </div>
                <div className="row">
                  <button
                    type="button"
                    className={`inspect-icon-btn ${isFontSaved ? 'active' : ''}`}
                    aria-pressed={isFontSaved}
                    title={isAr ? 'حفظ الخط' : 'Bookmark font'}
                    onClick={() => toggleFontBookmark(f.name)}
                  >
                    {isFontSaved ? '★' : '☆'}
                  </button>
                  <button
                    type="button"
                    className={`inspect-apply-btn ${isCurrent ? 'active' : ''}`}
                    onClick={() => applyFamily(f)}
                  >
                    {isCurrent ? (isAr ? 'مُطبَّق' : 'Active') : isAr ? 'تطبيق' : 'Use'}
                  </button>
                </div>
              </div>

              <LazyFontPreview
                family={f}
                previewText={previewText}
                weight={d[f.script].weight}
                isArMode={isAr}
              />

              <div className="font-card-foot">
                <button
                  type="button"
                  className={`inspect-designer-btn ${isDesignerSaved ? 'active' : ''}`}
                  aria-pressed={isDesignerSaved}
                  onClick={() => toggleDesignerBookmark(f.designer)}
                >
                  {isDesignerSaved ? '★' : '☆'} {f.designer}
                </button>
                <span className="font-license">
                  {f.license} ·{' '}
                  {isLocal
                    ? isAr
                      ? 'محلي فقط'
                      : 'Local device only'
                    : canEmbed
                      ? isAr
                        ? 'تضمين وتصدير مسموح'
                        : 'Web embed & export OK'
                      : isAr
                        ? 'مرجع خارجي فقط'
                        : 'External link only'}
                </span>
                {f.url && (
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-ext-link">
                    {isAr ? 'المصدر ↗' : 'Source ↗'}
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="inspect-sources">
        <h4>{isAr ? 'مراجع الخطوط وعرب فونتس' : 'Font Catalogues & ArbFonts'}</h4>
        {sources ? (
          <>
            {sources('fonts')}
            {sources('arb')}
          </>
        ) : (
          <ul className="inspect-link-list">
            <li>
              <a href="https://fonts.google.com/" target="_blank" rel="noopener noreferrer">
                Google Fonts
              </a>
            </li>
            {ARBFONTS_FALLBACK.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function Inspect(props: InspectProps) {
  const { d, set, script, insert, sources } = props;
  const isAr = d.mode === 'ar';

  const [query, setQuery] = useState('');
  const [activeTray, setActiveTray] = useState<TrayId>('context');
  const [inspectedText, setInspectedText] = useState<string>('مِلْح');
  const [inspectedScript, setInspectedScript] = useState<'en' | 'ar'>('ar');
  const [testFeatures, setTestFeatures] = useState<NumMap>({});
  const [shaped, setShaped] = useState<Shape | null>(null);
  const [shapingBusy, setShapingBusy] = useState(false);

  // Compare across families
  const [compareFont, setCompareFont] = useState<string>('Amiri');
  const [compareShaped, setCompareShaped] = useState<Shape | null>(null);

  // Context tray: all 4 Arabic contexts shaped together
  const [contextShapes, setContextShapes] = useState<Record<string, Shape>>({});

  // Numbers tray: narrow width test & pnum/tnum comparison
  const [narrowWidth, setNarrowWidth] = useState<number>(130);
  const [numFigMode, setNumFigMode] = useState<'pnum' | 'tnum'>('tnum');
  const [numShapes, setNumShapes] = useState<{ a: Shape | null; b: Shape | null }>({ a: null, b: null });

  const searchResults = useMemo(() => searchUnicode(query), [query]);
  const currentTray = useMemo(() => TRAYS.find((t) => t.id === activeTray) ?? TRAYS[0], [activeTray]);

  const activeRun = d[inspectedScript];
  const mergedFeatures = useMemo(
    () => ({ ...activeRun.features, ...testFeatures }),
    [activeRun.features, testFeatures],
  );

  // Sync default compareFont when inspectedScript changes
  useEffect(() => {
    const candidates = families.filter((f) => f.script === inspectedScript && f.name !== activeRun.font);
    if (candidates.length > 0 && !candidates.some((c) => c.name === compareFont)) {
      setCompareFont(candidates[0].name);
    }
  }, [inspectedScript, activeRun.font, compareFont]);

  // Shape main inspected text
  useEffect(() => {
    let cancelled = false;
    setShapingBusy(true);
    shape({ ...activeRun, text: inspectedText, features: mergedFeatures }, inspectedScript)
      .then((res) => {
        if (!cancelled) setShaped(res);
      })
      .finally(() => {
        if (!cancelled) setShapingBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeRun, inspectedText, inspectedScript, mergedFeatures]);

  // Shape comparison family
  useEffect(() => {
    let cancelled = false;
    if (!compareFont) return;
    shape({ ...activeRun, font: compareFont, text: inspectedText, features: mergedFeatures }, inspectedScript)
      .then((res) => {
        if (!cancelled) setCompareShaped(res);
      })
      .catch(() => {
        if (!cancelled) setCompareShaped(null);
      });
    return () => {
      cancelled = true;
    };
  }, [activeRun, compareFont, inspectedText, inspectedScript, mergedFeatures]);

  // Shape all 4 Meem contexts when context tray is active
  useEffect(() => {
    if (activeTray !== 'context') return;
    let cancelled = false;
    const contextTray = TRAYS.find((t) => t.id === 'context');
    if (!contextTray) return;
    Promise.all(
      contextTray.items.map(async (item) => {
        const res = await shape({ ...d.ar, text: item.text, size: 36 }, 'ar');
        return [item.id, res] as const;
      }),
    ).then((pairs) => {
      if (cancelled) return;
      const next: Record<string, Shape> = {};
      for (const [id, res] of pairs) next[id] = res;
      setContextShapes(next);
    });
    return () => {
      cancelled = true;
    };
  }, [activeTray, d.ar]);

  // Shape 11.00 / 88.00 tabular vs proportional when numbers tray is active
  useEffect(() => {
    if (activeTray !== 'numbers') return;
    let cancelled = false;
    const feat: NumMap = numFigMode === 'tnum' ? { tnum: 1, pnum: 0 } : { tnum: 0, pnum: 1 };
    Promise.all([
      shape({ ...d.en, text: '11.00', size: 28, features: feat }, 'en'),
      shape({ ...d.en, text: '88.00', size: 28, features: feat }, 'en'),
    ]).then(([a, b]) => {
      if (!cancelled) setNumShapes({ a, b });
    });
    return () => {
      cancelled = true;
    };
  }, [activeTray, d.en, numFigMode]);

  const codePoints = useMemo(() => codePointsOf(inspectedText), [inspectedText]);

  function selectUnicodeEntry(entry: UnicodeEntry) {
    const nextScript: 'en' | 'ar' = entry.script === 'ar' ? 'ar' : entry.script === 'en' ? 'en' : script;
    setInspectedScript(nextScript);
    setInspectedText(entry.char);
    setTestFeatures({});
  }

  function toggleFeature(tag: string) {
    const cur = mergedFeatures[tag] ?? 0;
    const nextVal = cur > 0 ? 0 : 1;
    const next = { ...testFeatures, [tag]: nextVal };
    setTestFeatures(next);
    set({
      [inspectedScript]: {
        ...activeRun,
        features: { ...activeRun.features, [tag]: nextVal },
      },
    });
  }

  return (
    <aside
      className="glyph-inspector"
      lang={isAr ? 'ar' : 'en'}
      dir={isAr ? 'rtl' : 'ltr'}
      aria-label={isAr ? 'فاحص الحروف والرموز' : 'Glyph & Symbol Inspector'}
    >
      <header className="inspect-head">
        <h3>{isAr ? 'فاحص الحروف والرموز' : 'Glyphs, Signs & Symbols'}</h3>
        <p className="inspect-sub">
          {isAr
            ? 'ابحثي بالحرف أو الاسم أو رمز يونيكود، وافحصي التشكيل الفعلي من HarfBuzz.'
            : 'Search by character, name, or U+XXXX. Inspect real HarfBuzz glyph IDs, clusters and offsets.'}
        </p>
      </header>

      {/* Unicode search */}
      <div className="field">
        <label htmlFor="inspect-unicode-search">
          {isAr ? 'بحث يونيكود (حرف / اسم / U+0645)' : 'Unicode search (char / name / U+0645)'}
        </label>
        <input
          id="inspect-unicode-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isAr ? 'مثال: U+0645 أو ميم أو —' : 'e.g. U+0645, MEEM, —, →'}
        />
      </div>

      {searchResults.length > 0 ? (
        <ul className="inspect-search-results" aria-label={isAr ? 'نتائج يونيكود' : 'Unicode results'}>
          {searchResults.slice(0, 8).map((u) => (
            <li key={u.hex} className="inspect-search-row">
              <bdi className="inspect-char-badge" dir={u.script === 'ar' ? 'rtl' : 'ltr'} lang={u.script === 'ar' ? 'ar' : 'en'}>
                {u.char}
              </bdi>
              <div className="inspect-char-info">
                <strong>U+{u.hex}</strong>
                <span>{isAr ? u.nameAr : u.name}</span>
              </div>
              <div className="row">
                <button type="button" className="inspect-mini-btn" onClick={() => selectUnicodeEntry(u)}>
                  {isAr ? 'فحص' : 'Inspect'}
                </button>
                <button type="button" className="inspect-mini-btn" onClick={() => insert(u.char)}>
                  {isAr ? 'إدراج' : 'Insert'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="inspect-sub">{isAr ? 'لا توجد نتائج مطابقة.' : 'No matching Unicode entries.'}</p>
      )}

      {/* Five sample trays */}
      <div className="inspect-tray-tabs" role="tablist" aria-label={isAr ? 'مجموعات العينات الخمس' : 'Five sample trays'}>
        {TRAYS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            data-tray={t.id}
            aria-selected={activeTray === t.id}
            className={`inspect-chip ${activeTray === t.id ? 'active' : ''}`}
            onClick={() => setActiveTray(t.id)}
          >
            {isAr ? t.titleAr : t.titleEn}
          </button>
        ))}
      </div>

      <section className="inspect-tray-panel" aria-label={isAr ? currentTray.titleAr : currentTray.titleEn}>
        <p className="inspect-tray-prompt">{isAr ? currentTray.promptAr : currentTray.promptEn}</p>
        <div className="inspect-tray-grid">
          {currentTray.items.map((item) => {
            const isSel = inspectedText === item.text && inspectedScript === item.script;
            return (
              <div key={item.id} className={`inspect-tray-item ${isSel ? 'active' : ''}`}>
                <button
                  type="button"
                  className="inspect-tray-select"
                  onClick={() => {
                    setInspectedScript(item.script);
                    setInspectedText(item.text);
                    setTestFeatures({});
                  }}
                >
                  <bdi className="inspect-sample-glyph" dir={item.script === 'ar' ? 'rtl' : 'ltr'} lang={item.script}>
                    {item.text}
                  </bdi>
                  <span className="inspect-sample-label">{isAr ? item.labelAr : item.labelEn}</span>
                </button>
                <div className="row inspect-sample-actions">
                  <button
                    type="button"
                    className="inspect-mini-btn"
                    title={isAr ? 'إدراج عند المؤشر' : 'Insert at caret'}
                    onClick={() => insert(item.text)}
                  >
                    {isAr ? '+ إدراج' : '+ Insert'}
                  </button>
                  <button
                    type="button"
                    className="inspect-mini-btn"
                    title={isAr ? 'تحميل في النموذج' : 'Load in proof'}
                    onClick={() => set({ [item.script]: { ...d[item.script], text: item.text } })}
                  >
                    {isAr ? 'نموذج' : 'Proof'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* HarfBuzz Shaping Readout */}
      <section className="inspect-shaping" aria-label={isAr ? 'قراءة التشكيل الفعلي' : 'Shaping readout'}>
        <div className="inspect-shaping-head">
          <h4>{isAr ? 'اليونيكود مقابل الرموز المشكّلة' : 'Unicode Sequence vs. Shaped Glyphs'}</h4>
          <span className="inspect-font-pill">{activeRun.font}</span>
        </div>

        <div className="inspect-svg-stage" dir={inspectedScript === 'ar' ? 'rtl' : 'ltr'}>
          {shapingBusy && !shaped ? (
            <span>{isAr ? 'جارٍ التشكيل…' : 'Shaping…'}</span>
          ) : (
            <ShapedSvg result={shaped} height={64} label={inspectedText} />
          )}
        </div>

        <div className="inspect-seq-block">
          <strong>{isAr ? 'سلسلة يونيكود الأصلية:' : 'Logical Unicode:'}</strong>
          <div className="inspect-pill-row">
            {codePoints.map((cp, i) => (
              <span key={`${cp.hex}-${i}`} className="inspect-code-pill">
                <bdi>{cp.char}</bdi> U+{cp.hex}
              </span>
            ))}
          </div>
        </div>

        <div className="inspect-seq-block">
          <strong>
            {isAr ? 'الرموز المختارة من الخط (HarfBuzz):' : 'Shaped Glyphs (HarfBuzz):'}
          </strong>
          {shaped && shaped.glyphs.length > 0 ? (
            <ul className="inspect-glyph-list">
              {shaped.glyphs.map((g, idx) => {
                const isMissing = g.id === 0;
                const hasOffset = g.dx !== 0 || g.dy !== 0;
                return (
                  <li key={`${g.id}-${g.cluster}-${idx}`} className={isMissing ? 'inspect-glyph-missing' : ''}>
                    <span>GID #{g.id}</span>
                    <span>{isAr ? `عنقود ${g.cluster}` : `cl ${g.cluster}`}</span>
                    <span>adv {g.advance}px</span>
                    {hasOffset && (
                      <span>
                        Δ({g.dx}, {g.dy})
                      </span>
                    )}
                    {isMissing && <em>{isAr ? 'مفقود (.notdef)' : 'missing (.notdef)'}</em>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="inspect-sub">
              {isAr ? 'بيانات التشكيل غير متاحة لهذا الخط.' : 'Shaping data unavailable for this font.'}
            </p>
          )}
        </div>

        {shaped && shaped.glyphs.length > 0 && shaped.glyphs.length < codePoints.length && (
          <p className="inspect-note">
            {isAr
              ? `تم رصد استبدال/دمج: ${codePoints.length} نقاط يونيكود → ${shaped.glyphs.length} رموز.`
              : `Substitution observed: ${codePoints.length} Unicode code points → ${shaped.glyphs.length} shaped glyphs.`}
          </p>
        )}

        {shaped && shaped.warnings.length > 0 && (
          <ul className="inspect-warnings" role="alert">
            {shaped.warnings.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        )}
      </section>

      {/* OpenType Substitutions & Alternates */}
      <section className="inspect-features" aria-label={isAr ? 'خصائص OpenType والبدائل' : 'OpenType Features & Alternates'}>
        <h4>{isAr ? 'البدائل وخصائص OpenType' : 'Substitutions & Alternates'}</h4>
        {inspectedScript === 'ar' && (
          <p className="inspect-note">
            {isAr
              ? `الربط العربي الإلزامي محمي: ${REQUIRED_ARABIC_TAGS.join(', ')}`
              : `Required Arabic shaping locked: ${REQUIRED_ARABIC_TAGS.join(', ')}`}
          </p>
        )}
        <div className="inspect-feat-grid">
          {OPTIONAL_FEATURES.map((feat) => {
            const supported = shaped ? shaped.tags.includes(feat.tag) : false;
            const on = (mergedFeatures[feat.tag] ?? 0) > 0;
            return (
              <button
                key={feat.tag}
                type="button"
                disabled={!supported}
                aria-pressed={supported ? on : undefined}
                className={`inspect-feat-btn ${on && supported ? 'active' : ''}`}
                onClick={() => toggleFeature(feat.tag)}
              >
                <span>{isAr ? feat.labelAr : feat.labelEn}</span>
                <small>{supported ? (on ? 'ON' : 'OFF') : isAr ? 'غير متاح' : 'Unavailable'}</small>
              </button>
            );
          })}
        </div>
      </section>

      {/* Compare across families */}
      <section className="inspect-compare" aria-label={isAr ? 'مقارنة بين الخطوط' : 'Compare across families'}>
        <div className="inspect-shaping-head">
          <h4>{isAr ? 'مقارنة بين خطّين' : 'Compare Across Families'}</h4>
          <select
            aria-label={isAr ? 'اختاري خطًا للمقارنة' : 'Select family to compare'}
            value={compareFont}
            onChange={(e) => setCompareFont(e.target.value)}
          >
            {families
              .filter((f) => f.script === inspectedScript)
              .map((f) => (
                <option key={f.name} value={f.name}>
                  {f.name}
                </option>
              ))}
          </select>
        </div>
        <div className="inspect-compare-grid">
          <div className="inspect-compare-card">
            <span className="inspect-font-pill">{activeRun.font}</span>
            <ShapedSvg result={shaped} height={48} label={inspectedText} />
            <small>
              {shaped ? `${shaped.glyphs.length} glyphs · ${shaped.width}px` : '—'}
            </small>
          </div>
          <div className="inspect-compare-card">
            <span className="inspect-font-pill">{compareFont}</span>
            <ShapedSvg result={compareShaped} height={48} label={inspectedText} />
            <small>
              {compareShaped ? `${compareShaped.glyphs.length} glyphs · ${compareShaped.width}px` : '—'}
            </small>
          </div>
        </div>
      </section>

      {/* Applied Test per active tray */}
      <section className="inspect-applied" aria-label={isAr ? 'الاختبار التطبيقي' : 'Applied test'}>
        <h4>{isAr ? 'الاختبار التطبيقي' : 'Applied Test'}</h4>

        {activeTray === 'context' && (
          <div className="inspect-context-strip" dir="rtl" lang="ar">
            {TRAYS[0].items.map((item) => {
              const res = contextShapes[item.id] ?? null;
              const meemIdx = [...item.text].indexOf('م');
              return (
                <div key={item.id} className="inspect-context-card">
                  <bdi className="inspect-context-word">{item.text}</bdi>
                  <ShapedSvg result={res} height={44} highlightCluster={meemIdx >= 0 ? meemIdx : undefined} label={item.text} />
                  <small dir="ltr">
                    {res ? res.glyphs.map((g) => `#${g.id}`).join(' ') : '…'}
                  </small>
                </div>
              );
            })}
          </div>
        )}

        {activeTray === 'ligatures' && (
          <div className="inspect-applied-box">
            <p className="inspect-note">
              {isAr
                ? 'جرّبي تعطيل liga على fi/fl ثم تحقّقي من بقاء لا و شَّ متصلتين.'
                : 'Toggle liga above on fi / fl, then verify لا and شَّ keep required Arabic shaping.'}
            </p>
            <div className="row">
              <button type="button" className="inspect-mini-btn" onClick={() => toggleFeature('liga')}>
                {isAr ? 'تبديل liga' : 'Toggle liga'}
              </button>
              <button type="button" className="inspect-mini-btn" onClick={() => toggleFeature('dlig')}>
                {isAr ? 'تبديل dlig' : 'Toggle dlig'}
              </button>
            </div>
          </div>
        )}

        {activeTray === 'punctuation' && (
          <div className="inspect-applied-box">
            <div className="inspect-bidi-pair">
              <div>
                <strong>{isAr ? 'مدى زمني' : 'Time range'}</strong>
                <p>
                  <bdi dir="ltr" lang="en">Doors 7–9 pm</bdi> · <bdi dir="rtl" lang="ar">الأبواب ٧–٩ م</bdi>
                </p>
              </div>
              <div>
                <strong>{isAr ? 'بُعد هندسي' : 'Dimension'}</strong>
                <p>
                  <bdi dir="ltr" lang="en">12 × 18 cm (12′ 6″)</bdi>
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTray === 'numbers' && (
          <div className="inspect-applied-box">
            <div className="row">
              <button
                type="button"
                className={`inspect-chip ${numFigMode === 'tnum' ? 'active' : ''}`}
                onClick={() => setNumFigMode('tnum')}
              >
                tnum (Tabular)
              </button>
              <button
                type="button"
                className={`inspect-chip ${numFigMode === 'pnum' ? 'active' : ''}`}
                onClick={() => setNumFigMode('pnum')}
              >
                pnum (Proportional)
              </button>
            </div>
            <div className="inspect-num-align">
              <div>
                <ShapedSvg result={numShapes.a} height={36} label="11.00" />
                <small>{numShapes.a ? `${numShapes.a.width}px` : ''}</small>
              </div>
              <div>
                <ShapedSvg result={numShapes.b} height={36} label="88.00" />
                <small>{numShapes.b ? `${numShapes.b.width}px` : ''}</small>
              </div>
            </div>

            <label className="field">
              <span>
                {isAr ? `اختبار ضيق العرض: ${narrowWidth}px` : `Narrow width test: ${narrowWidth}px`}
              </span>
              <input
                type="range"
                min={90}
                max={220}
                value={narrowWidth}
                onChange={(e) => setNarrowWidth(Number(e.target.value))}
              />
            </label>
            <div className="inspect-narrow-box" style={{ width: `${narrowWidth}px` }}>
              <span className="inspect-nowrap">12.5%</span>{' '}
              <bdi className="inspect-nowrap" dir="rtl" lang="ar">١٢٫٥٪</bdi>{' '}
              <span className="inspect-nowrap">$48.00</span>{' '}
              <span>48 px</span>{' '}
              <span className="inspect-nowrap">1,250</span>
            </div>
          </div>
        )}

        {activeTray === 'symbols' && (
          <div className="inspect-applied-box">
            <p className="inspect-note">
              {isAr
                ? 'الاتجاه الفعلي للأسهم معزول حتى لا ينعكس داخل السطر العربي:'
                : 'Physical sign direction stays isolated from reading direction:'}
            </p>
            <p className="inspect-bidi-pair">
              <bdi dir="ltr" lang="en">Gate B-12 →</bdi>
              <br />
              <bdi dir="rtl" lang="ar">
                بوابة <bdi dir="ltr">B-12</bdi> <bdi dir="ltr">→</bdi>
              </bdi>
            </p>
          </div>
        )}
      </section>

      {/* Inspector References */}
      <div className="inspect-sources">
        <h4>{isAr ? 'مراجع الفحص ويونيكود' : 'Inspector & Unicode References'}</h4>
        {sources ? (
          sources('inspect')
        ) : (
          <ul className="inspect-link-list">
            {INSPECT_FALLBACK_LINKS.map((link) => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
