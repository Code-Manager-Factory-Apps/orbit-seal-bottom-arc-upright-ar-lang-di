import { del, get, set } from 'idb-keyval';
import type { Pair } from './model';

const MANIFEST_KEY = 'orbit:archive:names';
const DB_PREFIX = 'orbit:archive:project:';
const clone = <T,>(x: T): T => structuredClone(x);
const isPair = (x: unknown): x is Pair => {
  if (!x || typeof x !== 'object') return false;
  const p = x as Partial<Pair>;
  return !!p.a && !!p.b && typeof p.critique === 'string' && ['en', 'ar', 'mix'].includes(String(p.a.mode)) && ['en', 'ar', 'mix'].includes(String(p.b.mode));
};
function readNames(): string[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(MANIFEST_KEY) ?? '[]');
    return Array.isArray(data) ? [...new Set(data.filter((n): n is string => typeof n === 'string' && !!n.trim()))] : [];
  } catch { return []; }
}
function writeNames(names: string[]) { localStorage.setItem(MANIFEST_KEY, JSON.stringify([...new Set(names)])); }
function key(name: string) { return `${DB_PREFIX}${name.trim()}`; }
function ensureName(name: string) {
  if (!name.trim()) throw new TypeError('Give this project a name.');
  if (name.trim().length > 120) throw new RangeError('Project names must be 120 characters or fewer.');
}

export async function names(): Promise<string[]> { return readNames().sort((a, b) => a.localeCompare(b)); }
export async function save(name: string, pair: Pair): Promise<void> {
  ensureName(name);
  if (!isPair(pair)) throw new TypeError('Cannot save an invalid project pair.');
  const cleanedName = name.trim();
  await set(key(cleanedName), clone(pair));
  try { writeNames([...readNames().filter(n => n !== cleanedName), cleanedName]); }
  catch (error) { await del(key(cleanedName)); throw error; }
}
export async function reopen(name: string): Promise<Pair> {
  ensureName(name);
  const value: unknown = await get(key(name.trim()));
  if (!isPair(value)) throw new Error(value === undefined ? `Saved project “${name}” was not found.` : `Saved project “${name}” is damaged.`);
  return clone(value);
}
export async function remove(name: string): Promise<void> {
  ensureName(name);
  await del(key(name.trim()));
  writeNames(readNames().filter(n => n !== name.trim()));
}

function portablePair(pair: Pair): Pair {
  const result = clone(pair);
  const cleanDoc = (doc: Pair['a']) => {
    for (const script of ['en', 'ar'] as const) {
      const font = doc[script].font;
      if (/^(data:|blob:|local:|file:)/i.test(font)) doc[script].font = 'Local font — reselect after import';
    }
  };
  cleanDoc(result.a); cleanDoc(result.b);
  if (result.failure) cleanDoc(result.failure);
  return result;
}

export async function download(kind: 'png' | 'txt' | 'json', pair: Pair, svgs: SVGSVGElement[] = []): Promise<void> {
  let blob: Blob;
  let filename: string;
  if (kind === 'json') {
    blob = new Blob([JSON.stringify({ format: 'orbit-project', version: 1, pair: portablePair(pair) }, null, 2)], { type: 'application/json' });
    filename = 'orbit-project.json';
  } else if (kind === 'txt') {
    const line = (label: string, doc: Pair['a']) => `${label}\nEnglish: ${doc.en.text}\nArabic: ${doc.ar.text}\nMode: ${doc.mode} | Treatment: ${doc.fx}\nFonts: ${doc.en.font}; ${doc.ar.font}\n`;
    blob = new Blob([`${line('A — pinned proof', pair.a)}\n${line('B — working proof', pair.b)}\n${pair.failure ? line('First failure', pair.failure) + '\n' : ''}Critique: ${pair.critique || '(none)'}`], { type: 'text/plain;charset=utf-8' });
    filename = 'orbit-transcript.txt';
  } else {
    const width = 960; const height = 720;
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('PNG export is unavailable because canvas could not be created.');
    ctx.fillStyle = pair.b.paper; ctx.fillRect(0, 0, width, height);
    const sources = svgs.slice(0, 2);
    if (sources.length) {
      await Promise.all(sources.map((svg, i) => new Promise<void>((resolve, reject) => {
        const markup = new XMLSerializer().serializeToString(svg);
        const image = new Image();
        image.onload = () => { ctx.drawImage(image, i * width / sources.length, 0, width / sources.length, height); resolve(); };
        image.onerror = () => reject(new Error('A specimen SVG could not be rendered for PNG export.'));
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
      })));
    } else {
      ctx.fillStyle = pair.b.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `500 ${Math.max(28, pair.b.en.size)}px Inter, sans-serif`;
      ctx.fillText(pair.b.en.text || pair.b.ar.text, width / 2, height / 2);
    }
    const png = await new Promise<Blob>((resolve, reject) => canvas.toBlob(blobValue => blobValue ? resolve(blobValue) : reject(new Error('Canvas could not produce a PNG.')), 'image/png'));
    blob = png; filename = 'orbit-comparison.png';
  }
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export async function read(file: File): Promise<Pair> {
  let value: unknown;
  try { value = JSON.parse(await file.text()); }
  catch { throw new Error('This file is not valid project JSON.'); }
  const candidate = value && typeof value === 'object' && 'pair' in value ? (value as { pair: unknown }).pair : value;
  if (!isPair(candidate)) throw new Error('This file does not contain a valid ORBIT project.');
  return clone(candidate);
}
