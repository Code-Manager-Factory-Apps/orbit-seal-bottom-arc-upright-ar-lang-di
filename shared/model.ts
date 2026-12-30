export type Mode = 'en' | 'ar' | 'mix';
export type Fx = 'straight' | 'diagonal' | 'vertical' | 'arc' | 'seal' | 'wave' | 'ribbon' | 'perspective' | 'cylinder' | 'extrusion' | 'overlap' | 'motion';
export type Map = Record<string, number>;

export interface Run {
  text: string;
  font: string;
  size: number;
  weight: number;
  width: number;
  leading: number;
  baseline: number;
  tracking: number;
  pairs: Map;
  axes: Map;
  features: Map;
}

export interface Doc {
  mode: Mode;
  en: Run;
  ar: Run;
  fx: Fx;
  p: Map;
  ink: string;
  paper: string;
  align: 'start' | 'center' | 'end';
  layout: 'en' | 'ar' | 'stack' | 'side';
  inline: string;
  grid: string[];
  lesson: string;
}

export interface Pair {
  a: Doc;
  b: Doc;
  failure?: Doc;
  critique: string;
}

export interface Preset { doc: Doc; focus: string }
export interface Clock { t: number; playing: boolean; loop: boolean }
export interface Editor {
  d: Doc;
  set: (patch: Partial<Doc>) => void;
  script: 'en' | 'ar';
  setScript: (s: 'en' | 'ar') => void;
  insert: (s: string) => void;
  clock: Clock;
  tick: (patch: Partial<Clock>) => void;
}

/** Treatment parameters are numeric so controls, history and project files share one exact representation. */
export const defaults: Map = {
  angle: 0, radius: 110, start: -90, amplitude: 18, wavelength: 160, phase: 0,
  topRadius: 110, bottomRadius: 110, topStart: -90, bottomStart: 90,
  topDirection: 1, bottomDirection: -1, arBottom: 0, linkRadii: 1,
  bend: 1, perspective: 0.18, cylinderRadius: 110,
  cylinderRotation: 0, depth: 12, depthAngle: 45, light: 315, opacity: 0.65,
  offsetX: 8, offsetY: 8, duration: 1800, hold: 500, zoom: 1, gridSnap: 10,
  handle1: 0, handle2: 0, layer: 0, startAmplitude: 0, startPhase: 0, easing: 1, lineGap: 1.4, magnification: 1, view: 1,
};

/**
 * Reads whether top and bottom seal radii are linked.
 * Uses persisted `linkRadii` when present, and falls back to radius equality for legacy docs.
 */
export function isLinkedRadii(p: Map): boolean {
  if (p.linkRadii !== undefined && Number.isFinite(p.linkRadii)) {
    return p.linkRadii !== 0;
  }
  const top = p.topRadius ?? defaults.topRadius;
  const bottom = p.bottomRadius ?? defaults.bottomRadius;
  return top === bottom;
}

/**
 * Reads a numeric treatment parameter with fallback to `defaults` (and legacy link inference).
 */
export function readParam(p: Map, key: keyof typeof defaults): number {
  if (key === 'linkRadii') return isLinkedRadii(p) ? 1 : 0;
  const val = p[key];
  return val !== undefined && Number.isFinite(val) ? val : defaults[key];
}

const run = (text: string, font: string, size: number, weight: number): Run => ({
  text, font, size, weight, width: 100, leading: 1.25, baseline: 0, tracking: 0,
  pairs: {}, axes: {}, features: {},
});

function makeDoc(mode: Mode, blank = false): Doc {
  const enText = blank || mode === 'ar' ? '' : mode === 'mix' ? 'WAVE' : 'WAVE';
  const arText = blank || mode === 'en' ? '' : mode === 'mix' ? 'مَوْجَة' : 'مَوْجَة';
  return {
    mode,
    en: run(enText, mode === 'mix' ? 'IBM Plex Sans' : 'Bodoni Moda', mode === 'mix' ? 56 : 76, 500),
    ar: run(arText, mode === 'mix' ? 'IBM Plex Sans Arabic' : 'IBM Plex Sans Arabic', mode === 'mix' ? 54 : 62, 500),
    fx: blank ? 'straight' : 'seal',
    p: { ...defaults, ...(mode === 'en' || mode === 'ar' ? { radius: 55, topRadius: 55, bottomRadius: 55 } : {}) },
    ink: '#101331', paper: '#FAF9F4', align: 'center', layout: mode === 'ar' ? 'ar' : mode === 'mix' ? 'stack' : 'en',
    inline: '', grid: [], lesson: mode === 'mix' ? 'circular-wordmark' : '',
  };
}

export function seed(mode: Mode, blank = false): Pair {
  const a = makeDoc(mode, blank);
  const b = structuredClone(a);
  a.p.radius = a.p.topRadius = a.p.bottomRadius = 55;
  b.p.radius = b.p.topRadius = b.p.bottomRadius = 75;
  if (!blank) { a.lesson = 'circular-wordmark'; b.lesson = 'circular-wordmark'; }
  return { a, b, critique: '' };
}
