// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { defaults, seed, type Mode, type Pair } from './model';
import { useProject } from './history';
import { download, names, read, remove, reopen, save } from './archive';

let host: HTMLDivElement;
let root: Root;
let current: ReturnType<typeof useProject>;
function Harness({ mode }: { mode: Mode }) {
  current = useProject(mode);
  return null;
}
function mount(mode: Mode) {
  host = document.createElement('div'); document.body.append(host); root = createRoot(host);
  act(() => root.render(React.createElement(Harness, { mode })));
}
afterEach(() => { if (root) act(() => root.unmount()); host?.remove(); });
beforeEach(() => {
  (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const entries = new Map<string, string>();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, String(value)); },
    removeItem: (key: string) => { entries.delete(key); },
    clear: () => { entries.clear(); },
  } });
  indexedDB.deleteDatabase('keyval-store');
});

describe('ORBIT project model', () => {
  it('keeps an explicit load across a mode change and saves the loaded draft', () => {
    mount('en');
    const imported = seed('ar');
    imported.b.ar.text = 'بوابة';
    act(() => {
      root.render(React.createElement(Harness, { mode: 'ar' }));
      current.load(imported);
    });
    expect(current.pair).toEqual(imported);
    expect(JSON.parse(localStorage.getItem('orbit:draft:ar')!)).toEqual(imported);
  });

  it('creates exact 55 and 75 unit circular seal seeds', () => {
    const pair = seed('mix');
    expect(pair.a.p.radius).toBe(55);
    expect(pair.b.p.radius).toBe(75);
    expect(seed('en').a.p.radius).toBe(55);
    expect(seed('ar').b.p.radius).toBe(75);
    expect(pair.a.en.text).toBe('WAVE');
    expect(pair.a.ar.text).toBe('مَوْجَة');
  });

  it('keeps script modes isolated and blank canvases script clean', () => {
    expect(seed('en', true).b.ar.text).toBe('');
    expect(seed('ar', true).b.en.text).toBe('');
    expect(seed('mix', true).b.en.text).toBe('');
    mount('en');
    act(() => current.edit({ en: { ...current.pair.b.en, text: 'TIDE' } }));
    act(() => root.render(React.createElement(Harness, { mode: 'ar' })));
    expect(current.pair.b.ar.text).toBe('مَوْجَة');
    act(() => current.edit({ ar: { ...current.pair.b.ar, text: 'نَجْم' } }));
    act(() => root.render(React.createElement(Harness, { mode: 'en' })));
    expect(current.pair.b.en.text).toBe('TIDE');
    act(() => root.render(React.createElement(Harness, { mode: 'ar' })));
    expect(current.pair.b.ar.text).toBe('نَجْم');
  });

  it('stores first failure and restores exact edits through undo and redo', () => {
    mount('en');
    const original = current.pair.b;
    act(() => current.edit({ p: { ...current.pair.b.p, amplitude: 75.25 } }));
    act(() => current.act('fail'));
    expect(current.pair.failure?.p.amplitude).toBe(75.25);
    act(() => current.act('undo'));
    expect(current.pair.failure).toBeUndefined();
    expect(current.pair.b.p.amplitude).toBe(75.25);
    act(() => current.act('undo'));
    expect(current.pair.b.p.amplitude).toBe(defaults.amplitude);
    act(() => current.act('redo'));
    expect(current.pair.b.p.amplitude).toBe(75.25);
    act(() => current.act('redo'));
    expect(current.pair.failure?.p.amplitude).toBe(75.25);
    expect(original.p.amplitude).toBe(defaults.amplitude);
  });

  it('pins, swaps and resets whole documents without mutating earlier snapshots', () => {
    mount('en');
    act(() => current.edit({ en: { ...current.pair.b.en, text: 'BEND' } }));
    act(() => current.act('pin'));
    expect(current.pair.a.en.text).toBe('BEND');
    act(() => current.edit({ en: { ...current.pair.b.en, text: 'WARP' } }));
    act(() => current.act('swap'));
    expect(current.pair.a.en.text).toBe('WARP');
    expect(current.pair.b.en.text).toBe('BEND');
    act(() => current.act('reset'));
    expect(current.pair).toEqual(seed('en'));
  });
});

describe('project archive', () => {
  it('round trips editable JSON and does not embed private font bytes or references', async () => {
    const pair = seed('mix'); pair.b.en.font = 'data:font/woff2;base64,c2VjcmV0';
    const click = HTMLAnchorElement.prototype.click;
    let exported: Blob | undefined;
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: (blob: Blob) => { exported = blob; return 'blob:orbit-test'; } });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: () => {} });
    let href = '';
    HTMLAnchorElement.prototype.click = function () { href = this.href; };
    try {
      await download('json', pair);
      expect(href).toBe('blob:orbit-test');
      const file = new File([exported!], 'project.json', { type: 'application/json' });
      Object.defineProperty(file, 'text', { value: () => new Promise<string>((resolve, reject) => {
        const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(reader.error); reader.readAsText(exported!);
      }) });
      const imported = await read(file);
      expect(imported.b.en.font).toBe('Local font — reselect after import');
      expect(JSON.stringify(imported)).not.toContain('c2VjcmV0');
      expect(imported.b.ar.text).toBe(pair.b.ar.text);
    } finally {
      await new Promise(resolve => setTimeout(resolve, 5));
      HTMLAnchorElement.prototype.click = click;
      delete (URL as unknown as { createObjectURL?: unknown }).createObjectURL;
      delete (URL as unknown as { revokeObjectURL?: unknown }).revokeObjectURL;
    }
  });

  it('saves, lists, reopens and removes named IndexedDB projects', async () => {
    const pair = seed('ar'); pair.critique = 'Clear at a glance.';
    await save('Arabic seal', pair);
    expect(await names()).toContain('Arabic seal');
    expect(await reopen('Arabic seal')).toEqual(pair);
    await remove('Arabic seal');
    expect(await names()).not.toContain('Arabic seal');
    await expect(reopen('Arabic seal')).rejects.toThrow('not found');
  });

  it('rejects malformed imports and reports corrupt archive entries', async () => {
    const badJson = new File(['{broken'], 'bad.json'); Object.defineProperty(badJson, 'text', { value: async () => '{broken' });
    const badShape = new File(['{}'], 'bad.json'); Object.defineProperty(badShape, 'text', { value: async () => '{"pair":{"a":{},"b":{},"critique":""}}' });
    await expect(read(badJson)).rejects.toThrow('not valid');
    await expect(read(badShape)).rejects.toThrow('valid ORBIT');
    await save('damaged', seed('en'));
    const { set } = await import('idb-keyval');
    await set('orbit:archive:project:damaged', { broken: true });
    await expect(reopen('damaged')).rejects.toThrow('damaged');
  });
});
