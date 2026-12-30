import type { Doc, Fx, Run } from '../../shared/model';
import type { Shape } from '../../shared/fonts';

export type Point = { x: number; y: number };
export type Contour = Point[];
export type GeometryOptions = { width?: number; height?: number; centerX?: number; centerY?: number; scaleX?: number };

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const fmt = (n: number) => Number.isFinite(n) ? String(Math.round(n * 1000) / 1000) : '0';

/** Parse HarfBuzz's M/L/Q/C/Z outlines and flatten curves to a bounded screen-space error. */
export function flattenPath(path: string, tolerance = 0.65): Contour[] {
  const tokens = path.match(/[MLQCZ]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g) || [];
  const contours: Contour[] = [];
  let contour: Contour = [];
  let at: Point = { x: 0, y: 0 };
  let start: Point = at;
  let i = 0;
  const take = () => Number(tokens[i++]);
  const put = (p: Point) => { contour.push(p); at = p; };
  const flush = () => { if (contour.length > 1) contours.push(contour); contour = []; };
  const quad = (a: Point, c: Point, b: Point, depth = 0) => {
    const chord = distance(a, b);
    const flat = distance(c, mid(a, b)) <= tolerance || depth > 12;
    if (flat || chord < 0.05) { put(b); return; }
    const ac = mid(a, c), cb = mid(c, b), center = mid(ac, cb);
    quad(a, ac, center, depth + 1); quad(center, cb, b, depth + 1);
  };
  const cubic = (a: Point, c1: Point, c2: Point, b: Point, depth = 0) => {
    const flat = Math.max(distance(c1, mid(a, b)), distance(c2, mid(a, b))) <= tolerance || depth > 12;
    if (flat || distance(a, b) < 0.05) { put(b); return; }
    const a1 = mid(a, c1), c = mid(c1, c2), b2 = mid(c2, b);
    const a2 = mid(a1, c), b1 = mid(c, b2), center = mid(a2, b1);
    cubic(a, a1, a2, center, depth + 1); cubic(center, b1, b2, b, depth + 1);
  };
  while (i < tokens.length) {
    const op = tokens[i++];
    if (op === 'M') { flush(); at = { x: take(), y: take() }; start = at; contour = [at]; }
    else if (op === 'L') put({ x: take(), y: take() });
    else if (op === 'Q') { const c = { x: take(), y: take() }, b = { x: take(), y: take() }; quad(at, c, b); }
    else if (op === 'C') { const c1 = { x: take(), y: take() }, c2 = { x: take(), y: take() }, b = { x: take(), y: take() }; cubic(at, c1, c2, b); }
    else if (op === 'Z') { if (contour.length && distance(at, start) > 0.001) contour.push(start); flush(); at = start; }
  }
  flush();
  return contours;
}

export function contoursToPath(contours: Contour[]): string {
  return contours.filter(c => c.length > 1).map(c => `M${fmt(c[0].x)},${fmt(c[0].y)}${c.slice(1).map(p => `L${fmt(p.x)},${fmt(p.y)}`).join('')}Z`).join('');
}

function baselinePoint(x: number, y: number, fx: Fx, d: Doc, opts: Required<GeometryOptions>, totalWidth: number): { p: Point; angle: number; hidden?: boolean } {
  const p = d.p, cx = opts.centerX, cy = opts.centerY, u = (x - totalWidth / 2) / Math.max(1, totalWidth);
  if (fx === 'arc' || fx === 'seal') {
    const radius = Math.max(24, Math.abs((fx === 'seal' ? p.topRadius : p.radius) || 110));
    const direction = p.bend ?? 1;
    // Keep every point on the same short, centered sweep. At small radii a
    // wide word can otherwise wrap past a full turn and fold back over itself.
    const sweep = Math.min(Math.max(totalWidth / radius, 0), Math.PI);
    const theta = ((p.start ?? -90) * Math.PI / 180) + u * sweep * direction;
    // Compress deep inward strokes smoothly so distinct points never fold
    // through the center. Preserve the baseline and shallow offsets.
    const inset = direction * y;
    const knee = radius * 0.25;
    const room = radius * 0.35;
    const radial = inset > knee
      ? radius - knee - room * (inset - knee) / (room + inset - knee)
      : radius - inset;
    return {
      p: { x: cx + radial * Math.cos(theta), y: cy + radial * Math.sin(theta) },
      // The lower arc runs counterclockwise as x advances; its glyph baseline
      // follows that tangent so the outlines remain upright.
      angle: theta + direction * Math.PI / 2,
    };
  }
  if (fx === 'wave' || fx === 'motion') {
    const amp = clamp(p.amplitude || 0, -90, 90), wave = Math.max(8, Math.abs(p.wavelength || 160)), phase = (p.phase || 0) * Math.PI / 180;
    const k = 2 * Math.PI / wave, yy = amp * Math.sin(k * (x - totalWidth / 2) + phase);
    return { p: { x: cx + x - totalWidth / 2, y: cy + yy + y }, angle: Math.atan(amp * k * Math.cos(k * (x - totalWidth / 2) + phase)) };
  }
  if (fx === 'ribbon') {
    const t = clamp(x / Math.max(1, totalWidth), 0, 1), bend = clamp(p.bend ?? 1, -3, 3);
    const dx = totalWidth, phase = (p.phase || 0) * Math.PI / 180;
    const amplitude = p.amplitude ?? 18;
    const dy = bend * 28 + amplitude * Math.cos(phase);
    const shift = amplitude * Math.sin(phase);
    const h1 = dy + shift + (p.handle1 ?? 0), h2 = -dy + shift + (p.handle2 ?? 0);
    const curve = (q: number) => ({ x: (1 - q) ** 3 * -dx / 2 + 3 * (1 - q) ** 2 * q * -dx / 6 + 3 * (1 - q) * q ** 2 * dx / 6 + q ** 3 * dx / 2,
      y: 3 * (1 - q) ** 2 * q * h1 + 3 * (1 - q) * q ** 2 * h2 });
    const a = curve(t), b = curve(t + 0.001);
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    return { p: { x: cx + a.x - y * Math.sin(angle), y: cy + a.y + y * Math.cos(angle) }, angle };
  }
  if (fx === 'perspective') {
    const amount = clamp(p.perspective || 0, -0.75, 0.75), scale = clamp(1 - amount * u, 0.35, 2.4);
    const angle = (p.angle ?? 0) * Math.PI / 180;
    const dx = x - totalWidth / 2;
    return { p: { x: cx + (dx * Math.cos(angle) - y * Math.sin(angle)) * scale,
      y: cy + (dx * Math.sin(angle) + y * Math.cos(angle)) * scale }, angle };
  }
  if (fx === 'cylinder') {
    const r = Math.max(30, Math.abs(p.cylinderRadius || 110)), theta = (x - totalWidth / 2) / r + (p.cylinderRotation || 0) * Math.PI / 180;
    const visible = Math.cos(theta) >= 0;
    const scale = Math.max(0.06, Math.cos(theta));
    return { p: { x: cx + r * Math.sin(theta) + y * Math.sin(theta), y: cy + y }, angle: Math.atan2(Math.sin(theta), Math.max(0.001, Math.cos(theta))), hidden: !visible || scale < 0.055 };
  }
  return { p: { x: cx + x - totalWidth / 2, y: cy + y }, angle: 0 };
}

export function transformOutline(path: string, origin: Point, fx: Fx, d: Doc, totalWidth: number, opts: GeometryOptions = {}): string {
  const full = { scaleX: 1, width: 480, height: 360, centerX: 240, centerY: 180, ...opts };
  // Long straight edges also curve under non-linear projections.
  const curved = ['arc', 'seal', 'wave', 'motion', 'ribbon', 'cylinder'].includes(fx);
  const subdivide = (point: Point, index: number, contour: Contour) => {
    if (!curved || !index) return [point];
    const prev = contour[index - 1];
    const steps = clamp(Math.ceil(Math.abs(point.x - prev.x) / 4), 1, 128);
    return Array.from({ length: steps }, (_, k) => ({
      x: prev.x + (point.x - prev.x) * (k + 1) / steps,
      y: prev.y + (point.y - prev.y) * (k + 1) / steps,
    }));
  };
  const contours = flattenPath(path).map(contour => contour.flatMap(subdivide).map(pt => {
    const x = origin.x + pt.x * full.scaleX, y = origin.y + pt.y;
    if (fx === 'diagonal' || fx === 'vertical') {
      const angle = (d.p.angle || 0) * Math.PI / 180 + (fx === 'vertical' ? Math.PI / 2 : 0), dx = x - totalWidth / 2;
      return { x: full.centerX + dx * Math.cos(angle) - y * Math.sin(angle), y: full.centerY + dx * Math.sin(angle) + y * Math.cos(angle) };
    }
    if (fx === 'extrusion') return { x: full.centerX + x - totalWidth / 2, y: full.centerY + y };
    if (fx === 'overlap' || fx === 'straight') return { x: full.centerX + x - totalWidth / 2, y: full.centerY + y };
    return baselinePoint(x, y, fx, d, full, totalWidth).p;
  }));
  return contoursToPath(contours);
}

export function cylinderVisible(x: number, width: number, d: Doc): boolean {
  const r = Math.max(30, Math.abs(d.p.cylinderRadius || 110));
  return Math.cos((x - width / 2) / r + (d.p.cylinderRotation || 0) * Math.PI / 180) >= 0;
}

export function interpolateDoc(a: Doc, b: Doc, t: number, easing: 'linear' | 'ease' | 'ease-in' | 'ease-out' = 'ease'): Doc {
  let u = clamp(t, 0, 1);
  if (easing === 'ease') u = u * u * (3 - 2 * u);
  else if (easing === 'ease-in') u *= u;
  else if (easing === 'ease-out') u = 1 - (1 - u) ** 2;
  const p = { ...a.p };
  for (const key of new Set([...Object.keys(a.p), ...Object.keys(b.p)])) p[key] = (a.p[key] ?? 0) + ((b.p[key] ?? 0) - (a.p[key] ?? 0)) * u;
  const blendRun = (x: Run, y: Run): Run => ({ ...x, size: x.size + (y.size - x.size) * u, weight: x.weight + (y.weight - x.weight) * u,
    width: x.width + (y.width - x.width) * u, leading: x.leading + (y.leading - x.leading) * u, baseline: x.baseline + (y.baseline - x.baseline) * u,
    tracking: x.tracking + (y.tracking - x.tracking) * u, pairs: Object.fromEntries(Array.from(new Set([...Object.keys(x.pairs), ...Object.keys(y.pairs)]), k => [k, (x.pairs[k] || 0) + ((y.pairs[k] || 0) - (x.pairs[k] || 0)) * u])) });
  return { ...a, p, en: blendRun(a.en, b.en), ar: blendRun(a.ar, b.ar) };
}

export function outlinePlacement(shape: Shape, run: Run, d: Doc, script: 'en' | 'ar', opts: GeometryOptions = {}) {
  // The shaper already accounts for tracking and pair spacing.
  const scaleX = clamp(run.width / 100, 0.35, 2.5);
  const width = Math.max(1, shape.width * scaleX);
  return { width, paths: shape.glyphs.map(g => {
    // HarfBuzz already positions RTL glyphs and zero-advance marks visually.
    const x = g.x * scaleX;
    return { ...g, x, advance: g.advance * scaleX,
      d: transformOutline(g.path, { x, y: g.y + run.baseline }, d.fx, d, width, { ...opts, scaleX }),
  }; }) };
}
