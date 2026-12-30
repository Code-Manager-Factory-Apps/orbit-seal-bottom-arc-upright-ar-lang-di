import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = path.join(root, 'features/lessons/data.ts');
const ledgerPath = path.join(root, 'features/lessons/status.json');
const scanFiles = [
  'features/lessons/data.ts',
  'features/lessons/Lessons.tsx',
  'features/inspect/Inspect.tsx',
  'features/app/Studio.tsx',
];

const checkedOn = new Date().toISOString().slice(0, 10);
const timeoutMs = 10000;
const maxRetries = 2;
const concurrency = 5;

const urlSet = new Set();
for (const rel of scanFiles) {
  const content = await readFile(path.join(root, rel), 'utf8');
  const matches = content.match(/https?:\/\/[^\s'"`<>]+/g) ?? [];
  for (const raw of matches) {
    urlSet.add(raw.replace(/[),;]+$/, ''));
  }
}

const dataSource = await readFile(dataPath, 'utf8');
const linksBlock = dataSource.match(/export const links:\s*Record<string,\s*string>\s*=\s*\{([\s\S]*?)\n\};/);
if (!linksBlock) throw new Error('Could not locate links export in features/lessons/data.ts');
const linkKeys = [...linksBlock[1].matchAll(/'([a-z0-9-]+)'\s*:/g)].map((m) => m[1]);
const urls = [...urlSet];
if (urls.length === 0) throw new Error('No external URLs found across source files');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function request(url, method) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent': 'ORBIT-source-ledger/1.0',
        accept: 'text/html,application/xhtml+xml,application/pdf,*/*;q=0.8',
      },
    });
    await response.body?.cancel().catch(() => {});
    return { status: response.status, finalUrl: response.url };
  } finally {
    clearTimeout(timer);
  }
}

function classifyError(error) {
  if (error?.name === 'AbortError' || error?.name === 'TimeoutError') {
    return { kind: 'timeout', reason: `timeout after ${timeoutMs} ms` };
  }
  const code = error?.cause?.code || error?.code;
  const msg = String(error?.cause?.message || error?.message || error).slice(0, 140);
  return {
    kind: 'network',
    reason: code ? `network block/error (${code}): ${msg}` : `network block/error: ${msg}`,
  };
}

async function probeOnce(url, baseUrl) {
  let headResult = null;
  let headErr = null;
  try {
    headResult = await request(url, 'HEAD');
  } catch (err) {
    headErr = err;
  }

  if (headResult && headResult.status < 400) {
    const redirected = headResult.finalUrl !== baseUrl ? `redirected to ${headResult.finalUrl}` : 'HEAD';
    return { status: headResult.status, kind: 'ok', note: redirected };
  }

  // HEAD failed or returned >= 400 (may be disallowed or misleading); verify with GET.
  const headNote = headResult
    ? `HEAD ${headResult.status}`
    : `HEAD ${classifyError(headErr).reason}`;

  try {
    const getResult = await request(url, 'GET');
    const redir = getResult.finalUrl !== baseUrl ? `, redirected to ${getResult.finalUrl}` : '';
    if (getResult.status < 400) {
      return { status: getResult.status, kind: 'ok', note: `${headNote}; GET fallback${redir}` };
    }
    return {
      status: getResult.status,
      kind: 'http',
      note: `HTTP ${getResult.status} via GET (${headNote}${redir})`,
    };
  } catch (getErr) {
    const classified = classifyError(getErr);
    return {
      status: null,
      kind: classified.kind,
      note: `${classified.reason} (${headNote})`,
    };
  }
}

async function check(url) {
  const fragment = new URL(url).hash;
  const baseUrl = url.split('#')[0];
  let last = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (attempt > 0) await sleep(400 * attempt);
    last = await probeOnce(url, baseUrl);
    const retryable = last.status === null || last.status === 429 || last.status >= 500;
    if (!retryable) break;
  }

  let note = last.note;
  if (fragment) note += `; fragment ${fragment} retained in link`;
  return [url, { status: last.status, date: checkedOn, note }, last.kind];
}

const results = [];
for (let i = 0; i < urls.length; i += concurrency) {
  results.push(...await Promise.all(urls.slice(i, i + concurrency).map(check)));
}

const ledger = Object.fromEntries(results.map(([url, entry]) => [url, entry]));
await writeFile(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`);

const okCount = results.filter(([, e]) => e.status !== null && e.status < 400).length;
const httpFailCount = results.filter(([, e]) => e.status !== null && e.status >= 400).length;
const timeoutCount = results.filter(([, , kind]) => kind === 'timeout').length;
const networkCount = results.filter(([, , kind]) => kind === 'network').length;

console.log(
  `links=${okCount}/${results.length} checked=${checkedOn} linkKeys=${linkKeys.length} httpFail=${httpFailCount} timeout=${timeoutCount} networkError=${networkCount}`,
);
for (const [url, entry, kind] of results) {
  const tag = entry.status !== null ? `HTTP ${entry.status}` : kind.toUpperCase();
  if (entry.status === null || entry.status >= 400) {
    console.log(`${tag} ${url} — ${entry.note}`);
  }
}
