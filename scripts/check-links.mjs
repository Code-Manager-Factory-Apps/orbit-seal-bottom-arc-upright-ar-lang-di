import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = path.join(root, 'features/lessons/data.ts');
const ledgerPath = path.join(root, 'features/lessons/status.json');
const checkedOn = '2026-12-30';
const timeoutMs = 9000;
const concurrency = 5;

const source = await readFile(dataPath, 'utf8');
const urls = [...new Set(source.match(/https?:\/\/[^\s'"`<>]+/g) ?? [])].map((raw) => raw.replace(/[),;]+$/, ''));
if (urls.length === 0) throw new Error('No literal URLs found in features/lessons/data.ts');

async function request(url, method) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { method, redirect: 'follow', signal: controller.signal, headers: { 'user-agent': 'ORBIT-source-ledger/1.0' } });
    return { status: response.status, finalUrl: response.url };
  } finally {
    clearTimeout(timer);
  }
}

async function check(url) {
  const fragment = new URL(url).hash;
  try {
    let result = await request(url, 'HEAD');
    let note = result.finalUrl !== url.split('#')[0] ? `redirected to ${result.finalUrl}` : 'HEAD';
    if ([403, 405, 501].includes(result.status)) {
      const get = await request(url, 'GET');
      result = get;
      note = `${note}; GET fallback${get.finalUrl !== url.split('#')[0] ? `, redirected to ${get.finalUrl}` : ''}`;
    }
    if (fragment) note += `; fragment ${fragment} retained in link`;
    return [url, { status: result.status, date: checkedOn, note }];
  } catch (error) {
    const reason = error?.name === 'AbortError' ? `timeout after ${timeoutMs} ms` : String(error?.cause?.code || error?.message || error).slice(0, 160);
    return [url, { status: null, date: checkedOn, note: `request failed: ${reason}${fragment ? `; fragment ${fragment} retained in link` : ''}` }];
  }
}

const results = [];
for (let i = 0; i < urls.length; i += concurrency) {
  results.push(...await Promise.all(urls.slice(i, i + concurrency).map(check)));
}
const ledger = Object.fromEntries(results);
await writeFile(ledgerPath, `${JSON.stringify(ledger, null, 2)}\n`);
const good = results.filter(([, entry]) => entry.status !== null && entry.status < 400).length;
console.log(`links=${good}/${results.length} checked=${checkedOn}`);
for (const [url, entry] of results) {
  if (entry.status === null || entry.status >= 400) console.log(`${entry.status ?? 'BLOCKED'} ${url} — ${entry.note}`);
}
