/// <reference types="vite/client" />
import * as hb from 'harfbuzzjs';
import type { Run } from './model';
import catalog from './catalog.json' with { type: 'json' };

export type Family = {
  name: string;
  script: 'en' | 'ar';
  style: string;
  designer: string;
  url: string;
  license: string;
  axes: Record<string, [number, number, number]>;
  weights: number[];
  subsets: string[];
  files: string[];
};

export type ShapedGlyph = {
  id: number;
  cluster: number;
  path: string;
  x: number;
  y: number;
  dx: number;
  dy: number;
  advance: number;
};

export type Shape = {
  glyphs: ShapedGlyph[];
  width: number;
  tags: string[];
  warnings: string[];
};

export const families: Family[] = (catalog.families as unknown as Family[]).map((f) => ({
  ...f,
  axes: { ...f.axes },
  weights: [...f.weights],
  subsets: [...f.subsets],
  files: [...f.files],
}));

const REQUIRED_ARABIC_FEATURES = new Set([
  'ccmp',
  'locl',
  'isol',
  'init',
  'medi',
  'fina',
  'rlig',
  'mark',
  'mkmk',
  'calt',
]);

const binaryCache = new Map<string, Promise<Uint8Array>>();
const localBuffers = new Map<string, Uint8Array>();
const hbFaceCache = new Map<string, { blob: hb.Blob; face: hb.Face; tags: string[] }>();
const fontFaceLoaded = new Set<string>();

function isValidSfnt(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  const tag = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
  const u32 = (bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3];
  return u32 === 0x00010000 || tag === 'OTTO' || tag === 'true' || tag === 'typ1';
}

function pickFontFile(family: Family, weight: number): string | null {
  if (family.files.length === 0) return null;
  if (family.files.length === 1) return family.files[0];

  const weightTokens: [number, RegExp][] = [
    [100, /Thin/i],
    [200, /ExtraLight/i],
    [300, /Light/i],
    [400, /Regular/i],
    [500, /Medium/i],
    [600, /SemiBold/i],
    [800, /ExtraBold/i],
    [700, /Bold/i],
    [900, /Black/i],
  ];

  let bestFile = family.files[0];
  let bestDiff = Infinity;

  for (const file of family.files) {
    let fileWeight = 400;
    for (const [w, re] of weightTokens) {
      if (re.test(file)) {
        fileWeight = w;
        break;
      }
    }
    const diff = Math.abs(fileWeight - weight);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestFile = file;
    }
  }
  return bestFile;
}

async function registerBrowserFontFace(familyName: string, bytes: Uint8Array): Promise<void> {
  if (typeof FontFace === 'undefined' || typeof document === 'undefined') return;
  if (fontFaceLoaded.has(familyName)) return;
  fontFaceLoaded.add(familyName);
  try {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const face = new FontFace(familyName, copy.buffer);
    await face.load();
    document.fonts.add(face);
  } catch {
    fontFaceLoaded.delete(familyName);
  }
}

async function loadFontBytes(key: string, familyName: string, url: string | null): Promise<Uint8Array> {
  const local = localBuffers.get(familyName);
  if (local) {
    await registerBrowserFontFace(familyName, local);
    return local;
  }

  if (!url) {
    throw new Error(`No binary source for "${familyName}" — re-select the local font file on this device.`);
  }

  let pending = binaryCache.get(key);
  if (!pending) {
    pending = (async () => {
      const res = await fetch(typeof window === 'undefined' ? url : new URL('../fonts/' + url.split('/').pop(), import.meta.url).href);
      if (!res.ok) {
        throw new Error(`Failed to fetch font "${familyName}" (${res.status})`);
      }
      const bytes = new Uint8Array(await res.arrayBuffer());
      await registerBrowserFontFace(familyName, bytes);
      return bytes;
    })();
    binaryCache.set(key, pending);
  }
  return pending;
}

async function getHbFace(
  cacheKey: string,
  familyName: string,
  url: string | null,
): Promise<{ face: hb.Face; tags: string[] }> {
  const cached = hbFaceCache.get(cacheKey);
  if (cached) return { face: cached.face, tags: cached.tags };

  const bytes = await loadFontBytes(cacheKey, familyName, url);
  const blob = new hb.Blob(bytes);
  const face = new hb.Face(blob);
  if (!face.upem || face.upem <= 0) {
    throw new Error(`Invalid font face for "${familyName}"`);
  }

  const tagSet = new Set<string>([
    ...face.getTableFeatureTags('GSUB'),
    ...face.getTableFeatureTags('GPOS'),
  ]);
  const tags = [...tagSet].sort();

  hbFaceCache.set(cacheKey, { blob, face, tags });
  return { face, tags };
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

function scalePathYDown(rawPath: string, scale: number): string {
  if (!rawPath) return '';
  return rawPath.replace(/([MLQCZ])([^MLQCZ]*)/g, (_m, cmd: string, args: string) => {
    if (cmd === 'Z') return 'Z';
    const nums = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
    const scaled: number[] = [];
    for (let i = 0; i < nums.length; i += 2) {
      const x = round3(nums[i] * scale);
      const y = round3(-nums[i + 1] * scale);
      scaled.push(x, y);
    }
    return `${cmd}${scaled.join(',')}`;
  });
}

function resolveFamily(requestedName: string, script: 'en' | 'ar'): { family: Family; fallbackWarning?: string } {
  const exact = families.find((f) => f.name === requestedName);
  if (exact) return { family: exact };

  const fallbackName = script === 'ar' ? 'IBM Plex Sans Arabic' : 'Inter';
  const fallback = families.find((f) => f.name === fallbackName) || families[0];
  return {
    family: fallback,
    fallbackWarning: `Font "${requestedName}" is unavailable; fell back to "${fallback.name}".`,
  };
}

function codePointAtUtf16(text: string, utf16Index: number): { ch: string; hex: string } {
  const cp = text.codePointAt(utf16Index);
  if (cp === undefined) return { ch: '', hex: '0000' };
  return {
    ch: String.fromCodePoint(cp),
    hex: cp.toString(16).toUpperCase().padStart(4, '0'),
  };
}

export async function addLocal(file: File, script: 'en' | 'ar' = 'en'): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!isValidSfnt(bytes)) {
    throw new Error(`"${file.name}" is not a valid TTF/OTF font file.`);
  }

  const blob = new hb.Blob(bytes);
  const face = new hb.Face(blob);
  if (!face.upem || face.upem <= 0) {
    throw new Error(`Could not parse font tables in "${file.name}".`);
  }

  const axisInfos = face.getAxisInfos();
  const axes: Record<string, [number, number, number]> = {};
  for (const [tag, info] of Object.entries(axisInfos)) {
    const a = info as unknown as { min: number; default: number; max: number };
    axes[tag] = [a.min, a.default, a.max];
  }

  const tags = [...new Set([...face.getTableFeatureTags('GSUB'), ...face.getTableFeatureTags('GPOS')])].sort();
  const baseName = file.name.replace(/\.(ttf|otf)$/i, '').trim() || 'Private Font';
  const stableRef = `Local: ${baseName}${script === "ar" ? " (AR)" : ""}`;

  localBuffers.set(stableRef, bytes);
  hbFaceCache.set(`local:${stableRef}`, { blob, face, tags });
  await registerBrowserFontFace(stableRef, bytes);

  const weights = axes.wght
    ? Array.from({ length: 9 }, (_, i) => (i + 1) * 100).filter(
        (w) => w >= axes.wght[0] && w <= axes.wght[2],
      )
    : [400];

  const existingIdx = families.findIndex((f) => f.name === stableRef);
  const entry: Family = {
    name: stableRef,
    script,
    style: 'private-local',
    designer: 'Local device file',
    url: '',
    license: 'Private (local device only)',
    axes,
    weights: weights.length > 0 ? weights : [400],
    subsets: [],
    files: [],
  };

  if (existingIdx >= 0) {
    families[existingIdx] = entry;
  } else {
    families.push(entry);
  }

  return stableRef;
}

export async function shape(r: Run, script: 'en' | 'ar'): Promise<Shape> {
  const warnings: string[] = [];
  const { family, fallbackWarning } = resolveFamily(r.font, script);
  if (fallbackWarning) warnings.push(fallbackWarning);

  const isLocal = localBuffers.has(family.name);
  const fileUrl = isLocal ? null : pickFontFile(family, r.weight);
  const cacheKey = isLocal ? `local:${family.name}` : `${family.name}::${fileUrl || 'none'}`;

  let face: hb.Face;
  let tags: string[];
  try {
    const loaded = await getHbFace(cacheKey, family.name, fileUrl);
    face = loaded.face;
    tags = loaded.tags;
  } catch (err) {
    warnings.push(err instanceof Error ? err.message : String(err));
    return { glyphs: [], width: 0, tags: [], warnings };
  }

  if (!r.text) {
    return { glyphs: [], width: 0, tags, warnings };
  }

  if (script === 'ar' && r.tracking !== 0) {
    warnings.push('Uniform tracking is disabled on joined Arabic runs to preserve connections.');
  }

  const font = new hb.Font(face);
  const buffer = new hb.Buffer();

  const upem = face.upem;
    font.setScale(upem, upem);

    // Apply variable axes if present in the binary
    const axisInfos = face.getAxisInfos();
    const variations: hb.Variation[] = [];
    const requestedAxes: Record<string, number> = {
      ...(r.axes || {}),
    };
    if (axisInfos.wght && requestedAxes.wght === undefined) {
      requestedAxes.wght = r.weight;
    }
    if (axisInfos.wdth && requestedAxes.wdth === undefined) {
      requestedAxes.wdth = r.width;
    }
    for (const [tag, info] of Object.entries(axisInfos)) {
      if (requestedAxes[tag] !== undefined) {
        const a = info as unknown as { min: number; default: number; max: number };
        const clamped = Math.min(a.max, Math.max(a.min, requestedAxes[tag]));
        variations.push(new hb.Variation(tag, clamped));
      }
    }
    if (variations.length > 0) {
      font.setVariations(variations);
    }

    // Build OpenType feature list, preserving required Arabic shaping
    const supportedSet = new Set(tags);
    const features: hb.Feature[] = [];
    for (const [tag, val] of Object.entries(r.features || {})) {
      if (tag.length !== 4) continue;
      if (script === 'ar' && REQUIRED_ARABIC_FEATURES.has(tag) && val === 0) {
        warnings.push(`Required Arabic shaping feature "${tag}" cannot be disabled.`);
        continue;
      }
      if (!supportedSet.has(tag)) {
        if (val > 0) {
          warnings.push(`OpenType feature "${tag}" is not supported by ${family.name}.`);
        }
        continue;
      }
      const spec = val <= 0 ? `-${tag}` : val === 1 ? `+${tag}` : `${tag}=${val}`;
      const parsedFeature = hb.Feature.fromString(spec);
      if (parsedFeature) features.push(parsedFeature);
    }

    buffer.addText(r.text);
    buffer.setClusterLevel(hb.ClusterLevel.MONOTONE_GRAPHEMES);
    if (script === 'ar') {
      buffer.setDirection(hb.Direction.RTL);
      buffer.setScript('Arab');
      buffer.setLanguage('ar');
    } else {
      buffer.setDirection(hb.Direction.LTR);
      buffer.setScript('Latn');
      buffer.setLanguage('en');
    }

    hb.shape(font, buffer, features);

    const infos = buffer.getGlyphInfos();
    const positions = buffer.getGlyphPositions();
    const scale = r.size / upem;
    const missingWarned = new Set<number>();

    const glyphs: ShapedGlyph[] = [];
    let penX = 0;
    const penY = 0;

    for (let i = 0; i < infos.length; i++) {
      const info = infos[i];
      const pos = positions[i];
      const gid = info.codepoint;

      if (gid === 0 && !missingWarned.has(info.cluster)) {
        missingWarned.add(info.cluster);
        const { ch, hex } = codePointAtUtf16(r.text, info.cluster);
        warnings.push(`Missing glyph for "${ch}" (U+${hex}) in ${family.name}.`);
      }

      const dx = round3(pos.xOffset * scale);
      const dy = round3(-pos.yOffset * scale);
      let advance = pos.xAdvance * scale;

      if (script === 'en' && i < infos.length - 1) {
        const nextInfo = infos[i + 1];
        if (nextInfo.cluster !== info.cluster) {
          const c1 = r.text[info.cluster] || '';
          const c2 = r.text[nextInfo.cluster] || '';
          const pairKey = `${c1}${c2}`;
          const pairAdj = r.pairs?.[pairKey] ?? 0;
          advance += pairAdj + (r.tracking || 0);
        }
      }

      const x = round3(penX + dx);
      const y = round3(penY + dy);
      const advRounded = round3(advance);
      const path = scalePathYDown(font.glyphToPath(gid), scale);

      glyphs.push({
        id: gid,
        cluster: info.cluster,
        path,
        x,
        y,
        dx,
        dy,
        advance: advRounded,
      });

      penX += advance;
    }

  return {
    glyphs,
    width: round3(penX),
    tags,
    warnings,
  };
}
