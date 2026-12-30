import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Mode, Preset } from '../../shared/model';
import { Lessons } from '../lessons/Lessons';
import { Studio } from './Studio';
import './app.css';

export type RoutePath = '/en' | '/ar' | '/mix' | '/lab';

interface NavState {
  scrollY?: number;
  documentHeight?: number;
  selectedLesson?: string;
  returnRoute?: RoutePath;
}

const NAV_ITEMS: { path: RoutePath; num: string; label: string; arLabel: string; lang: string; dir: 'ltr' | 'rtl' }[] = [
  { path: '/en', num: '01', label: 'English Resources', arLabel: 'English Resources', lang: 'en', dir: 'ltr' },
  { path: '/ar', num: '02', label: 'مراجع الحروف العربية', arLabel: 'مراجع الحروف العربية', lang: 'ar', dir: 'rtl' },
  { path: '/mix', num: '03', label: 'English + العربية', arLabel: 'English + العربية', lang: 'en', dir: 'ltr' },
  { path: '/lab', num: '04', label: 'Practice Space | مساحة التدريب', arLabel: 'مساحة التدريب', lang: 'en', dir: 'ltr' },
];

function normalizeRoute(pathname: string): RoutePath | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/en' || clean === '/ar' || clean === '/mix' || clean === '/lab') return clean;
  return null;
}

function readHistoryState(): NavState {
  const s = window.history.state;
  return s && typeof s === 'object' ? (s as NavState) : {};
}

export function App() {
  const [route, setRoute] = useState<RoutePath>(() => normalizeRoute(window.location.pathname) ?? '/lab');
  const [pendingPreset, setPendingPreset] = useState<Preset | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<string>(() => readHistoryState().selectedLesson ?? '');
  const [studioMode, setStudioMode] = useState<Mode>('en');
  const [returnRoute, setReturnRoute] = useState<RoutePath | null>(() => readHistoryState().returnRoute ?? null);
  const [restoredDocumentHeight, setRestoredDocumentHeight] = useState(0);
  const restoringRef = useRef<NavState | null>(null);

  // Keep the browser document language in sync with the rendered route before paint.
  const isArabicPage = route === '/ar' || (route === '/lab' && studioMode === 'ar');
  useLayoutEffect(() => {
    document.documentElement.lang = isArabicPage ? 'ar' : 'en';
    document.documentElement.dir = isArabicPage ? 'rtl' : 'ltr';
  }, [isArabicPage]);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
  }, []);

  // Root '/' or unknown paths replace to '/lab' on initial mount.
  useEffect(() => {
    const resolved = normalizeRoute(window.location.pathname);
    if (resolved && resolved !== window.location.pathname) window.history.replaceState(window.history.state, '', resolved);
    if (!resolved) {
      window.history.replaceState(window.history.state, '', '/lab');
      setRoute('/lab');
    }
  }, []);

  // Restore scroll position and lesson selection after route renders.
  const restoreView = useCallback((state: NavState) => {
    setSelectedLesson(state.selectedLesson ?? '');
    setRestoredDocumentHeight(state.documentHeight ?? 0);
    const restoreScroll = () => {
      if (typeof state.scrollY === 'number') {
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        // Resource proofs can finish measuring after the route mounts. Avoid a clamped
        // early restore by retrying as the document grows, until the saved position fits.
        if (maxScroll + 1 < state.scrollY) return false;
        window.scrollTo({ top: state.scrollY, behavior: 'instant' });
      }
      if (state.selectedLesson) {
        const card = document.querySelector<HTMLElement>(`[data-lesson="${CSS.escape(state.selectedLesson)}"]`);
        const trigger = card?.querySelector<HTMLElement>('.lesson-actions button');
        if (trigger) {
          trigger.focus({ preventScroll: true });
        }
      }
      return true;
    };

    let frame = 0;
    let observer: ResizeObserver | undefined;
    let timeout = 0;
    let settleTimer = 0;
    let restored = false;
    const attempt = () => {
      restored = restoreScroll();
      if (!restored) frame = window.requestAnimationFrame(attempt);
    };
    frame = window.requestAnimationFrame(attempt);
    if ('ResizeObserver' in window) {
      observer = new ResizeObserver(() => {
        // Content and font metrics can still shift after an initial successful restore.
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => observer?.disconnect(), 500);
        window.cancelAnimationFrame(frame);
        frame = window.requestAnimationFrame(() => {
          restoreScroll();
          restored = true;
        });
      });
      observer.observe(document.documentElement);
      observer.observe(document.body);
    }
    // Keep restoration bounded if a route never reaches its previous height.
    timeout = window.setTimeout(() => {
      observer?.disconnect();
      window.clearTimeout(settleTimer);
      window.cancelAnimationFrame(frame);
      if (!restored) window.scrollTo({ top: state.scrollY ?? 0, behavior: 'instant' });
    }, 2500);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const nextRoute = normalizeRoute(window.location.pathname) ?? '/lab';
      const state = readHistoryState();
      setRoute(nextRoute);
      setReturnRoute(state.returnRoute ?? null);
      if (nextRoute !== '/lab') {
        restoringRef.current = state;
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (route !== '/lab' && restoringRef.current) {
      const state = restoringRef.current;
      restoringRef.current = null;
      restoreView(state);
    }
  }, [route, restoreView]);

  const navigate = useCallback((nextPath: RoutePath, e?: React.MouseEvent<HTMLAnchorElement>) => {
    if (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
    }
    if (nextPath === route) return;

    // Persist current scroll & selection in the current history entry before leaving.
    const currentState = readHistoryState();
    window.history.replaceState(
      {
        ...currentState,
        scrollY: window.scrollY,
        documentHeight: document.documentElement.scrollHeight,
        selectedLesson: selectedLesson || currentState.selectedLesson,
      },
      '',
      window.location.pathname,
    );

    window.history.pushState({ scrollY: 0, selectedLesson: '' }, '', nextPath);
    setRoute(nextPath);
    setReturnRoute(null);
    setRestoredDocumentHeight(0);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route, selectedLesson]);

  const openPreset = useCallback((preset: Preset) => {
    const lessonId = preset.doc.lesson || '';
    const currentState = readHistoryState();
    window.history.replaceState(
      { ...currentState, scrollY: window.scrollY, documentHeight: document.documentElement.scrollHeight, selectedLesson: lessonId },
      '',
      window.location.pathname,
    );

    const nextReturn = route !== '/lab' ? route : null;
    window.history.pushState(
      { scrollY: 0, selectedLesson: lessonId, returnRoute: nextReturn ?? undefined },
      '',
      '/lab',
    );
    setSelectedLesson(lessonId);
    setPendingPreset(preset);
    setStudioMode(preset.doc.mode);
    setReturnRoute(nextReturn);
    setRestoredDocumentHeight(0);
    setRoute('/lab');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route]);

  const backToResource = useCallback(() => {
    if (returnRoute) {
      window.history.back();
    }
  }, [returnRoute]);

  return (
    <div
      className="app-shell"
      data-route={route}
      data-selected-lesson={selectedLesson || undefined}
      style={restoredDocumentHeight ? { minHeight: restoredDocumentHeight } : undefined}
    >
      <a className="sr-only skip-link" href="#page">
        {isArabicPage ? 'انتقلي إلى المحتوى الرئيسي' : 'Skip to main content'}
      </a>

      <header className="nav-bar">
        <div className="nav-brand">
          <a
            href="/lab"
            className="brand-link"
            onClick={(e) => navigate('/lab', e)}
            aria-label="ORBIT | مَدَار"
          >
            <svg className="orbital-mark" width="26" height="26" viewBox="0 0 28 28" aria-hidden="true">
              <circle cx="14" cy="14" r="10.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
              <ellipse
                cx="14"
                cy="14"
                rx="12.5"
                ry="5"
                transform="rotate(-24 14 14)"
                fill="none"
                stroke="#283DD5"
                strokeWidth="1.4"
              />
              <circle cx="14" cy="14" r="2.6" fill="#E4FC67" stroke="currentColor" strokeWidth="1.1" />
            </svg>
            <span className="brand-title">
              <span lang="en">ORBIT</span>
              <span className="brand-sep" aria-hidden="true"> | </span>
              <span lang="ar" dir="rtl">مَدَار</span>
            </span>
          </a>
        </div>

        <nav className="nav" aria-label={isArabicPage ? 'التنقل الرئيسي' : 'Primary navigation'}>
          {NAV_ITEMS.map((item) => {
            const active = route === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                aria-current={active ? 'page' : undefined}
                className={`nav-link ${active ? 'active' : ''}`}
                lang={item.lang}
                dir={item.dir}
                onClick={(e) => navigate(item.path, e)}
              >
                <span className="nav-num">{item.num}</span>
                <span className="nav-label">{isArabicPage && item.path === '/lab' ? item.arLabel : item.label}</span>
              </a>
            );
          })}
        </nav>
      </header>

      <main
        id="page"
        className="page-main"
        lang={route === '/ar' || (route === '/lab' && studioMode === 'ar') ? 'ar' : 'en'}
        dir={route === '/ar' || (route === '/lab' && studioMode === 'ar') ? 'rtl' : 'ltr'}
      >
        {route === '/en' && <Lessons mode="en" open={openPreset} />}
        {route === '/ar' && <Lessons mode="ar" open={openPreset} />}
        {route === '/mix' && <Lessons mode="mix" open={openPreset} />}
        {route === '/lab' && (
          <Studio
            preset={pendingPreset}
            onConsumePreset={() => setPendingPreset(null)}
            onModeChange={setStudioMode}
            returnRoute={returnRoute}
            onBackToResource={backToResource}
          />
        )}
      </main>
    </div>
  );
}
