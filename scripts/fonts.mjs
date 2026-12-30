#!/usr/bin/env node
/**
 * Fetches Google Fonts metadata for the 8 ORBIT starter families.
 * Uses process.env.GOOGLE_FONTS_API_KEY when present; otherwise documents the
 * gap and falls back to official google/fonts GitHub METADATA.pb + OFL.txt
 * and verifies raw licensed TTF URLs via HTTP HEAD.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = resolve(__dirname, '../shared/catalog.json');
const CHECKED_AT = '2026-12-30';

const STARTER_SPECS = [
  {
    name: 'Bodoni Moda',
    dir: 'bodonimoda',
    script: 'en',
    style: 'serif',
    url: 'https://fonts.google.com/specimen/Bodoni+Moda',
  },
  {
    name: 'Inter',
    dir: 'inter',
    script: 'en',
    style: 'sans-serif',
    url: 'https://fonts.google.com/specimen/Inter',
  },
  {
    name: 'Roboto Flex',
    dir: 'robotoflex',
    script: 'en',
    style: 'sans-serif',
    url: 'https://fonts.google.com/specimen/Roboto+Flex',
  },
  {
    name: 'Amiri',
    dir: 'amiri',
    script: 'ar',
    style: 'naskh-serif',
    url: 'https://fonts.google.com/specimen/Amiri',
  },
  {
    name: 'Noto Naskh Arabic',
    dir: 'notonaskharabic',
    script: 'ar',
    style: 'naskh',
    url: 'https://fonts.google.com/noto/specimen/Noto+Naskh+Arabic',
  },
  {
    name: 'Noto Kufi Arabic',
    dir: 'notokufiarabic',
    script: 'ar',
    style: 'kufi',
    url: 'https://fonts.google.com/noto/specimen/Noto+Kufi+Arabic',
  },
  {
    name: 'IBM Plex Sans',
    dir: 'ibmplexsans',
    script: 'en',
    style: 'sans-serif',
    url: 'https://fonts.google.com/specimen/IBM+Plex+Sans',
  },
  {
    name: 'IBM Plex Sans Arabic',
    dir: 'ibmplexsansarabic',
    script: 'ar',
    style: 'sans-serif',
    url: 'https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic',
  },
];

const DEFAULT_AXIS_VALUES = {
  wght: 400,
  wdth: 100,
  opsz: 14,
  slnt: 0,
  ital: 0,
  GRAD: 0,
  XOPQ: 96,
  YOPQ: 79,
  XTRA: 468,
  YTUC: 712,
  YTLC: 514,
  YTAS: 750,
  YTDE: -203,
  YTFI: 738,
};

function parseMetadataPb(text) {
  const topString = (key) => {
    const m = text.match(new RegExp(`^${key}:\\s*"([^"]*)"`, 'm'));
    return m ? m[1] : '';
  };

  const subsets = [];
  for (const m of text.matchAll(/^subsets:\s*"([^"]*)"/gm)) {
    if (m[1] !== 'menu') subsets.push(m[1]);
  }

  const fonts = [];
  for (const block of text.matchAll(/fonts\s*\{([\s\S]*?)\}/g)) {
    const b = block[1];
    const style = (b.match(/style:\s*"([^"]*)"/) || [])[1] || 'normal';
    const weight = Number((b.match(/weight:\s*(\d+)/) || [])[1] || 400);
    const filename = (b.match(/filename:\s*"([^"]*)"/) || [])[1] || '';
    if (filename) fonts.push({ style, weight, filename });
  }

  const axes = {};
  for (const block of text.matchAll(/axes\s*\{([\s\S]*?)\}/g)) {
    const b = block[1];
    const tag = (b.match(/tag:\s*"([^"]*)"/) || [])[1];
    const min = Number((b.match(/min_value:\s*([-\d.]+)/) || [])[1]);
    const max = Number((b.match(/max_value:\s*([-\d.]+)/) || [])[1]);
    if (tag && Number.isFinite(min) && Number.isFinite(max)) {
      const defRaw = DEFAULT_AXIS_VALUES[tag] ?? (min <= 0 && max >= 0 ? 0 : min);
      const def = Math.min(max, Math.max(min, defRaw));
      axes[tag] = [min, def, max];
    }
  }

  return {
    name: topString('name'),
    designer: topString('designer'),
    license: topString('license') || 'OFL',
    category: topString('category'),
    subsets,
    fonts,
    axes,
  };
}

function weightsFromMetadata(parsed) {
  const set = new Set();
  for (const f of parsed.fonts) {
    if (f.style === 'normal' && Number.isFinite(f.weight)) {
      set.add(f.weight);
    }
  }
  if (parsed.axes.wght) {
    const [min, , max] = parsed.axes.wght;
    for (let w = 100; w <= 900; w += 100) {
      if (w >= min && w <= max) set.add(w);
    }
  }
  if (set.size === 0) set.add(400);
  return [...set].sort((a, b) => a - b);
}

async function headStatus(url) {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    return res.status;
  } catch {
    return null;
  }
}

async function fetchDeveloperApi(apiKey) {
  const endpoint = `https://www.googleapis.com/webfonts/v1/webfonts?key=${encodeURIComponent(apiKey)}&capability=VF`;
  const res = await fetch(endpoint);
  if (!res.ok) {
    throw new Error(`Developer API HTTP ${res.status}`);
  }
  const data = await res.json();
  const byName = new Map();
  for (const item of data.items || []) {
    byName.set(item.family, item);
  }
  return byName;
}

async function main() {
  const apiKey = process.env.GOOGLE_FONTS_API_KEY || '';
  let apiFamilies = null;
  let apiGap = null;

  if (apiKey) {
    try {
      apiFamilies = await fetchDeveloperApi(apiKey);
    } catch (err) {
      apiGap = `GOOGLE_FONTS_API_KEY request failed (${err.message}); used official google/fonts GitHub METADATA.pb and verified raw licensed TTF URLs.`;
    }
  } else {
    apiGap = 'GOOGLE_FONTS_API_KEY not set in environment; used official google/fonts GitHub METADATA.pb and verified raw licensed TTF URLs.';
  }

  const families = [];

  for (const spec of STARTER_SPECS) {
    const baseRaw = `https://raw.githubusercontent.com/google/fonts/main/ofl/${spec.dir}`;
    const metaRes = await fetch(`${baseRaw}/METADATA.pb`);
    if (!metaRes.ok) {
      throw new Error(`Failed to fetch METADATA.pb for ${spec.name}: HTTP ${metaRes.status}`);
    }
    const parsed = parseMetadataPb(await metaRes.text());

    const oflStatus = await headStatus(`${baseRaw}/OFL.txt`);
    const licenseCode = parsed.license === 'OFL' ? 'OFL-1.1' : parsed.license;

    const apiEntry = apiFamilies?.get(spec.name);
    const axes = { ...parsed.axes };
    if (apiEntry?.axes) {
      for (const ax of apiEntry.axes) {
        const defRaw = DEFAULT_AXIS_VALUES[ax.tag] ?? (ax.start <= 0 && ax.end >= 0 ? 0 : ax.start);
        axes[ax.tag] = [ax.start, Math.min(ax.end, Math.max(ax.start, defRaw)), ax.end];
      }
    }

    const normalFonts = parsed.fonts.filter((f) => f.style === 'normal');
    const selectedFonts = normalFonts.length > 0 ? normalFonts : parsed.fonts;
    const files = selectedFonts.map((f) => `${baseRaw}/${encodeURIComponent(f.filename).replace(/%5B/g, '[').replace(/%5D/g, ']')}`);

    const primaryFileStatus = files[0] ? await headStatus(files[0]) : null;
    if (primaryFileStatus !== 200) {
      throw new Error(`Primary TTF check failed for ${spec.name} (${files[0]}): HTTP ${primaryFileStatus}`);
    }

    families.push({
      name: parsed.name || spec.name,
      script: spec.script,
      style: spec.style,
      designer: parsed.designer,
      url: spec.url,
      license: licenseCode,
      rights: {
        webEmbed: true,
        exportAllowed: true,
        oflVerifiedStatus: oflStatus,
      },
      axes,
      weights: weightsFromMetadata(parsed),
      subsets: apiEntry?.subsets || parsed.subsets,
      files,
      primaryFileStatus,
    });
  }

  const catalog = {
    provenance: {
      source: apiFamilies ? 'google-fonts-developer-api+github-metadata' : 'google-fonts-github-metadata',
      apiKeyPresent: Boolean(apiKey),
      gap: apiGap,
      checkedAt: CHECKED_AT,
    },
    families,
  };

  await mkdir(dirname(CATALOG_PATH), { recursive: true });
  await writeFile(CATALOG_PATH, JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  console.log(`Wrote ${families.length} families to ${CATALOG_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
