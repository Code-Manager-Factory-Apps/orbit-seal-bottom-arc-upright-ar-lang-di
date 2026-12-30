// @vitest-environment node
import { test, vi } from 'vitest';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Run } from './model';
import { addLocal, families, shape } from './fonts';
import { outlinePlacement } from '../features/proof/geometry';
import { seed } from './model';

const __dirname = dirname(fileURLToPath(import.meta.url));

vi.stubGlobal('fetch', async (url: string) => {
  const name = decodeURIComponent(new URL(url).pathname.split('/').pop()!);
  return new Response(new Uint8Array(await readFile(resolve(__dirname, '../public/fonts', name))));
});

function makeRun(overrides: Partial<Run>): Run {
  return {
    text: 'WAVE',
    font: 'Inter',
    size: 48,
    weight: 400,
    width: 100,
    leading: 1.2,
    baseline: 0,
    tracking: 0,
    pairs: {},
    axes: {},
    features: {},
    ...overrides,
  };
}

test('catalog contains all 8 verified OFL-1.1 families without API secrets', async () => {
  const raw = await readFile(resolve(__dirname, 'catalog.json'), 'utf8');
  assert.equal(families.length, 8);
  assert.ok(!/AIza[0-9A-Za-z_-]{20,}/.test(raw), 'catalog must not contain API secrets');

  const expected = [
    'Bodoni Moda',
    'Inter',
    'Roboto Flex',
    'Amiri',
    'Noto Naskh Arabic',
    'Noto Kufi Arabic',
    'IBM Plex Sans',
    'IBM Plex Sans Arabic',
  ];
  for (const name of expected) {
    const fam = families.find((f) => f.name === name);
    assert.ok(fam, `Missing starter family ${name}`);
    assert.equal(fam.license, 'OFL-1.1');
    assert.ok(fam.designer.length > 0, `${name} should have designer`);
    assert.ok(fam.files.length > 0, `${name} should have at least one TTF URL`);
  }
});

test('Arabic marked words produce real Y-down SVG paths, RTL clusters, and mark offsets', async () => {
  const words = ['مِلْح', 'قَمَر', 'نَجْم', 'نَسِيمُ البَحْرِ'];
  const meemIds = new Set<number>();

  for (const text of words) {
    const res = await shape(makeRun({ text, font: 'Amiri', size: 64 }), 'ar');
    assert.ok(res.glyphs.length > 0, `Expected glyphs for ${text}`);
    assert.ok(res.width > 0, `Expected positive width for ${text}`);
    assert.ok(res.tags.includes('init') && res.tags.includes('mark'), 'Amiri should expose Arabic GSUB/GPOS tags');

    for (const g of res.glyphs) {
      assert.notEqual(g.id, 0, `Unexpected .notdef in ${text}`);
      if (g.path) {
        assert.match(g.path, /^M[-\d.,MLQCZ\s]+$/, `Expected valid SVG path for ${text}`);
      }
    }

    // RTL visual order: clusters should be non-increasing
    for (let i = 1; i < res.glyphs.length; i++) {
      assert.ok(
        res.glyphs[i].cluster <= res.glyphs[i - 1].cluster,
        `Expected RTL cluster order in ${text}`,
      );
    }

    // Track distinct contextual glyph IDs for cluster of م
    const meemCluster = text.indexOf('م');
    const meemGlyph = res.glyphs.find((g) => g.cluster === meemCluster);
    if (meemGlyph) meemIds.add(meemGlyph.id);
  }

  assert.ok(meemIds.size >= 2, `Expected contextual م forms across words, got ${[...meemIds]}`);

  // Uniform tracking on Arabic must warn and not alter width
  const base = await shape(makeRun({ text: 'مِلْح', font: 'Amiri', size: 64, tracking: 0 }), 'ar');
  const tracked = await shape(makeRun({ text: 'مِلْح', font: 'Amiri', size: 64, tracking: 8 }), 'ar');
  assert.equal(tracked.width, base.width);
  assert.ok(tracked.warnings.some((w) => /tracking/i.test(w)));
});

test('real WAVE stays left-to-right and upright on the lower seal arc', async () => {
  const run = makeRun({ text: 'WAVE', font: 'Bodoni Moda', size: 64 });
  const shaped = await shape(run, 'en');
  const doc = seed('en').a;
  doc.fx = 'seal';
  const placed = outlinePlacement(shaped, run, {
    ...doc,
    p: { ...doc.p, topRadius: 55, start: 90, bend: -1 },
  }, 'en', { centerX: 240, centerY: 180 });

  assert.equal(placed.paths.length, shaped.glyphs.length);
  assert.deepEqual(placed.paths.map((g) => g.cluster), shaped.glyphs.map((g) => g.cluster));
  const baselineXs = placed.paths.map((g) => {
    const match = g.d.match(/^M(-?[\d.]+),(-?[\d.]+)/);
    assert.ok(match, 'each shaped WAVE glyph should retain its outline');
    return Number(match[1]);
  });
  assert.ok(baselineXs.every((x, i) => i === 0 || x >= baselineXs[i - 1]), 'visual glyphs should advance left-to-right');
  assert.ok(placed.paths[0].d.length > 20, 'the lower projection should retain the A/W outline, not replace the glyph');
});

test('Arabic shaping clusters, marks, joins, and coverage are unchanged by arc projection', async () => {
  const run = makeRun({ text: 'مِلْح', font: 'Amiri', size: 64 });
  const before = await shape(run, 'ar');
  const doc = seed('ar').a;
  doc.fx = 'seal';
  const placed = outlinePlacement(before, run, {
    ...doc,
    p: { ...doc.p, topRadius: 55, start: 90, bend: -1 },
  }, 'ar');
  const after = await shape(run, 'ar');

  assert.deepEqual(after.glyphs.map((g) => [g.id, g.cluster, g.x, g.y, g.advance]),
    before.glyphs.map((g) => [g.id, g.cluster, g.x, g.y, g.advance]));
  assert.deepEqual(after.warnings, before.warnings);
  assert.equal(placed.paths.length, before.glyphs.length);
  assert.ok(placed.paths.every((g) => g.d.length > 0), 'all joined letters and marks should survive projection');
  assert.ok(before.glyphs.length > 4, 'the marked word retains its vowel mark glyphs');
  const visualXs = placed.paths.map((g) => g.x);
  assert.ok(visualXs.every((x, i) => i === 0 || x <= visualXs[i - 1]),
    'HarfBuzz RTL visual order should occupy right-to-left pen positions on the arc');
});

test('Required Arabic ligatures stay intact while optional Latin ligatures toggle', async () => {
  const lamAlefDefault = await shape(makeRun({ text: 'لا', font: 'Amiri' }), 'ar');
  const lamAlefNoLiga = await shape(makeRun({ text: 'لا', font: 'Amiri', features: { liga: 0, init: 0 } }), 'ar');
  assert.ok(lamAlefDefault.glyphs.length >= 1);
  assert.deepEqual(
    lamAlefNoLiga.glyphs.map((g) => g.id),
    lamAlefDefault.glyphs.map((g) => g.id),
    'لا required Arabic shaping must stay intact when optional liga is off',
  );
  assert.ok(lamAlefNoLiga.warnings.some((w) => /init/i.test(w)));

  const shadda = await shape(makeRun({ text: 'شَّ', font: 'Amiri' }), 'ar');
  assert.ok(shadda.glyphs.length >= 2, 'شَّ should include base + mark glyphs');

  const fiOn = await shape(makeRun({ text: 'fi', font: 'IBM Plex Sans', features: { liga: 1 } }), 'en');
  const fiOff = await shape(makeRun({ text: 'fi', font: 'IBM Plex Sans', features: { liga: 0 } }), 'en');
  assert.ok(fiOn.tags.includes('liga'));
  assert.ok(fiOn.glyphs.length <= fiOff.glyphs.length);
});

test('Punctuation, Latin pair kerning, and tracking adjust final x origins and width', async () => {
  for (const text of ['after-party', '7–9 pm', 'Tonight — live', 'B-12']) {
    const res = await shape(makeRun({ text, font: 'Inter', size: 32 }), 'en');
    assert.ok(res.glyphs.length >= text.length - 1);
    assert.ok(res.width > 0);
  }

  const base = await shape(makeRun({ text: 'WAVE', font: 'Bodoni Moda', size: 60 }), 'en');
  const kerned = await shape(
    makeRun({
      text: 'WAVE',
      font: 'Bodoni Moda',
      size: 60,
      pairs: { WA: -6, AV: 4 },
      tracking: 2,
    }),
    'en',
  );
  // 3 inter-glyph gaps * 2px tracking + (-6 + 4) pair adjust = +4px delta
  assert.ok(Math.abs(kerned.width - (base.width + 4)) < 0.02);
});

test('Prices with tabular figures (tnum) align widths of 11.00 and 88.00', async () => {
  const p1 = await shape(makeRun({ text: '11.00', font: 'Inter', features: { tnum: 1 } }), 'en');
  const p2 = await shape(makeRun({ text: '88.00', font: 'Inter', features: { tnum: 1 } }), 'en');
  assert.ok(p1.tags.includes('tnum'), 'Inter should expose tnum');
  assert.ok(Math.abs(p1.width - p2.width) < 0.01, `Expected equal tabular widths: ${p1.width} vs ${p2.width}`);
});

test('Variable axes change glyph outlines', async () => {
  const light = await shape(makeRun({ text: 'WAVE', font: 'Inter', weight: 200, axes: { wght: 200 } }), 'en');
  const heavy = await shape(makeRun({ text: 'WAVE', font: 'Inter', weight: 800, axes: { wght: 800 } }), 'en');
  assert.notEqual(light.glyphs[0].path, heavy.glyphs[0].path, 'Variable weight axis should alter glyph path');
});

test('Fallback, missing glyphs, and unsupported features emit explicit warnings', async () => {
  const fallback = await shape(makeRun({ text: 'WAVE', font: 'DoesNotExist' }), 'en');
  assert.ok(fallback.warnings.some((w) => /fell back/i.test(w)));
  assert.ok(fallback.glyphs.length === 4);

  const unsupportedFeat = await shape(
    makeRun({ text: 'WAVE', font: 'Inter', features: { zzzz: 1 } }),
    'en',
  );
  assert.ok(unsupportedFeat.warnings.some((w) => /zzzz/i.test(w)));

  const missingGlyph = await shape(makeRun({ text: 'A\uFFFF', font: 'Inter' }), 'en');
  assert.ok(missingGlyph.warnings.some((w) => /U\+FFFF/i.test(w)));
});

test('addLocal stores private font in memory only and shapes with stable ref', async () => {
  const badFile = new File([new Uint8Array([1, 2, 3, 4])], 'broken.ttf');
  await assert.rejects(() => addLocal(badFile), /not a valid TTF\/OTF/);

  const interUrl = families.find((f) => f.name === 'Inter')!.files[0];
  const bytes = new Uint8Array(await (await fetch(interUrl)).arrayBuffer());
  const localFile = new File([bytes], 'PrivateTest.ttf', { type: 'font/ttf' });

  const ref = await addLocal(localFile);
  assert.equal(ref, 'Local: PrivateTest');

  const entry = families.find((f) => f.name === ref);
  assert.ok(entry);
  assert.deepEqual(entry.files, []);
  assert.match(entry.license, /Private/i);

  const shaped = await shape(makeRun({ text: 'WAVE', font: ref }), 'en');
  assert.equal(shaped.glyphs.length, 4);
  assert.equal(shaped.warnings.length, 0);
});
