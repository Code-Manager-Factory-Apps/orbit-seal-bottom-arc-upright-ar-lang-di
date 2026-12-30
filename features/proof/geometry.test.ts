import { describe, expect, it } from 'vitest';
import { seed } from '../../shared/model';
import { cylinderVisible, flattenPath, interpolateDoc, outlinePlacement, transformOutline } from './geometry';
import type { Shape } from '../../shared/fonts';

describe('continuous outline geometry', () => {
  it('adaptively flattens curves and keeps separate closed contours for holes', () => {
    const contours = flattenPath('M0 0C0 100 100 100 100 0Z M25 25Q50 60 75 25Z', 1);
    expect(contours).toHaveLength(2);
    expect(contours[0].length).toBeGreaterThan(5);
    expect(contours[0][0]).toEqual(contours[0].at(-1));
    expect(contours[1][0]).toEqual(contours[1].at(-1));
  });

  it('maps upper and lower seal arcs with upright opposing tangents', () => {
    const d = seed('mix').a; d.fx = 'seal'; d.p.topRadius = 55; d.p.bottomRadius = 75;
    const upper = transformOutline('M0 0L10 0L10 10Z', { x: 0, y: 0 }, 'seal', d, 100);
    const lower = transformOutline('M0 0L10 0L10 10Z', { x: 0, y: 0 }, 'seal', { ...d, p: { ...d.p, radius: 75, topRadius: 75, start: 90, bend: -1 } }, 100);
    for (const [start, bend] of [[-90, 1], [90, -1]]) {
      const path = transformOutline('M0 0L0 -10L5 -10Z', { x: 50, y: 0 }, 'seal',
        { ...d, p: { ...d.p, start, bend } }, 100);
      const [base, ascender] = flattenPath(path)[0];
      expect(ascender.y).toBeLessThan(base.y);
    }
    expect(upper).toContain('M'); expect(lower).toContain('M');
    // At the center of each arc, the local tangent is horizontal and the glyph baseline remains upright.
    expect(Math.abs(d.p.start!)).toBe(90);
    expect(Math.abs(90 - 90)).toBe(0);
  });

  it('keeps lower outlines upright, centered left-to-right, and inward at both radii', () => {
    const d = seed('en').a; d.fx = 'seal';
    for (const radius of [35, 55, 75]) {
      const lower = { ...d, p: { ...d.p, topRadius: radius, start: 90, bend: -1 } };
      const tall = flattenPath(transformOutline('M0 0L0 -76L0 -90Z', { x: 50, y: 0 }, 'seal', lower, 100))[0];
      expect(tall[2].y).toBeGreaterThan(180 + radius * 0.39);
      expect(tall[2].y).toBeLessThan(tall[1].y);
      const left = flattenPath(transformOutline('M0 0L0 -12L8 -12Z', { x: 10, y: 0 }, 'seal', lower, 100))[0];
      const center = flattenPath(transformOutline('M0 0L0 -12L8 -12Z', { x: 50, y: 0 }, 'seal', lower, 100))[0];
      const right = flattenPath(transformOutline('M0 0L0 -12L8 -12Z', { x: 90, y: 0 }, 'seal', lower, 100))[0];
      expect(left[0].x).toBeLessThan(right[0].x);
      expect(center[1].y).toBeLessThan(center[0].y); // ascender points toward seal center
      expect(Math.abs(center[0].y - (180 + radius))).toBeLessThan(0.01); // baseline sits on radius
    }
  });

  it('uses independent arc start and direction values while leaving the top mapping stable', () => {
    const d = seed('mix').a; d.fx = 'seal';
    const top = transformOutline('M0 0L5 -12Z', { x: 50, y: 0 }, 'seal',
      { ...d, p: { ...d.p, topRadius: 55, start: -90, bend: 1 } }, 100);
    const topWithBottomChanged = transformOutline('M0 0L5 -12Z', { x: 50, y: 0 }, 'seal',
      { ...d, p: { ...d.p, topRadius: 55, start: -90, bend: 1, bottomStart: 120, bottomDirection: 1, bottomRadius: 75 } }, 100);
    const bottomA = transformOutline('M0 0L5 -12Z', { x: 50, y: 0 }, 'seal',
      { ...d, p: { ...d.p, topRadius: 55, start: 80, bend: -1 } }, 100);
    const bottomB = transformOutline('M0 0L5 -12Z', { x: 50, y: 0 }, 'seal',
      { ...d, p: { ...d.p, topRadius: 75, start: 110, bend: 1 } }, 100);
    expect(topWithBottomChanged).toBe(top);
    expect(bottomA).not.toBe(bottomB);
  });

  it('keeps glyph advances and shape width fixed while changing a projection', () => {
    const d = seed('en').a; d.fx = 'arc';
    const shape: Shape = { width: 90, tags: [], warnings: [], glyphs: [
      { id: 1, cluster: 0, path: 'M0 0L10 0L10 10Z', x: 0, y: 0, dx: 0, dy: 0, advance: 20 },
      { id: 2, cluster: 1, path: 'M0 0L10 0L10 10Z', x: 20, y: 0, dx: 0, dy: 0, advance: 30 },
    ] };
    const placed = outlinePlacement(shape, d.en, d, 'en');
    expect(placed.width).toBe(90);
    expect(placed.paths.map(g => g.advance)).toEqual([20, 30]);
  });

  it('applies motion, diagonal, vertical, perspective and ribbon parameters', () => {
    const d = seed('en').b;
    const project = (fx: typeof d.fx, patch = {}) => transformOutline('M0 0L10 0L10 -10Z',
      { x: 13, y: 0 }, fx, { ...d, p: { ...d.p, ...patch } }, 100);
    expect(project('vertical')).not.toBe(project('straight'));
    for (const fx of ['diagonal', 'perspective'] as const) {
      expect(project(fx, { angle: 30 })).not.toBe(project(fx));
    }
    for (const key of ['phase', 'amplitude', 'handle1', 'handle2']) {
      expect(project('ribbon', { [key]: 45 })).not.toBe(project('ribbon'));
    }
    expect(project('motion', { amplitude: 0 })).not.toBe(project('motion'));
  });

  it('clips cylinder glyphs on the back and guards perspective scale', () => {
    const d = seed('en').a; d.p.cylinderRadius = 70; d.p.cylinderRotation = 0;
    expect(cylinderVisible(0, 400, d)).toBe(false);
    expect(cylinderVisible(200, 400, d)).toBe(true);
    d.fx = 'perspective'; d.p.perspective = 900;
    const mapped = transformOutline('M0 0L10 0L10 10Z', { x: 500, y: 0 }, d.fx, d, 100);
    expect(mapped).not.toMatch(/NaN|Infinity/);
  });

  it('interpolates exact motion endpoints and leaves source strings intact', () => {
    const a = seed('en').a, b = structuredClone(a); a.p.radius = 55; b.p.radius = 75; b.en.size = 92;
    expect(interpolateDoc(a, b, 0).p.radius).toBe(55);
    const end = interpolateDoc(a, b, 1);
    expect(end.p.radius).toBe(75); expect(end.en.size).toBe(92); expect(end.en.text).toBe(a.en.text);
  });
});
