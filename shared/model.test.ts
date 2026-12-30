// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import React, { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { defaults, isLinkedRadii, readParam, seed, type Mode, type Pair } from './model';
import { useProject } from './history';
import { download, names, read, remove, reopen, save } from './archive';
import { Edit, Effects } from '../features/edit/Edit';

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
    expect(current.pair.failure?.p.amplitude).toBe(75.25);
    expect(current.canUndo).toBe(false);
    expect(current.pair.b.p.amplitude).toBe(defaults.amplitude);
    act(() => current.act('redo'));
    expect(current.pair.b.p.amplitude).toBe(75.25);
    expect(current.canRedo).toBe(false);
    expect(current.pair.failure?.p.amplitude).toBe(75.25);
    act(() => current.act('pin'));
    expect(current.pair.failure).toBeUndefined();
    act(() => current.act('undo'));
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

function setInputValue(input: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  setter?.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('seal independent arc controls and saved state', () => {
  it('populates new numeric seal defaults and infers legacy link from radius equality', () => {
    expect(defaults.topStart).toBe(-90);
    expect(defaults.bottomStart).toBe(90);
    expect(defaults.topDirection).toBe(1);
    expect(defaults.bottomDirection).toBe(-1);
    expect(defaults.arBottom).toBe(0);
    expect(defaults.linkRadii).toBe(1);

    const mix = seed('mix');
    expect(mix.a.p.topStart).toBe(-90);
    expect(mix.a.p.bottomStart).toBe(90);
    expect(mix.a.p.topDirection).toBe(1);
    expect(mix.a.p.bottomDirection).toBe(-1);
    expect(mix.a.p.arBottom).toBe(0);
    expect(mix.a.p.linkRadii).toBe(1);
    expect(mix.b.p.radius).toBe(75);
    expect(mix.b.p.topRadius).toBe(75);
    expect(mix.b.p.bottomRadius).toBe(75);

    const legacyEqual = { radius: 80, topRadius: 80, bottomRadius: 80 };
    expect(isLinkedRadii(legacyEqual)).toBe(true);
    expect(readParam(legacyEqual, 'linkRadii')).toBe(1);
    expect(readParam(legacyEqual, 'topStart')).toBe(-90);
    expect(readParam(legacyEqual, 'bottomStart')).toBe(90);
    expect(readParam(legacyEqual, 'topDirection')).toBe(1);
    expect(readParam(legacyEqual, 'bottomDirection')).toBe(-1);
    expect(readParam(legacyEqual, 'arBottom')).toBe(0);

    const legacyUnequal = { radius: 80, topRadius: 60, bottomRadius: 95 };
    expect(isLinkedRadii(legacyUnequal)).toBe(false);
    expect(readParam(legacyUnequal, 'linkRadii')).toBe(0);

    const explicitUnlinkedEqual = { radius: 80, topRadius: 80, bottomRadius: 80, linkRadii: 0 };
    expect(isLinkedRadii(explicitUnlinkedEqual)).toBe(false);
  });

  it('round-trips new numeric seal settings through IndexedDB and JSON', async () => {
    const pair = seed('mix');
    pair.b.p.topStart = -45;
    pair.b.p.bottomStart = 120;
    pair.b.p.topDirection = -1;
    pair.b.p.bottomDirection = 1;
    pair.b.p.arBottom = 1;
    pair.b.p.linkRadii = 0;
    pair.b.p.topRadius = 92;
    pair.b.p.bottomRadius = 64;

    await save('Seal arcs', pair);
    const reopened = await reopen('Seal arcs');
    expect(reopened.b.p).toEqual(pair.b.p);

    const click = HTMLAnchorElement.prototype.click;
    let exported: Blob | undefined;
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: (blob: Blob) => { exported = blob; return 'blob:orbit-seal'; } });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: () => {} });
    HTMLAnchorElement.prototype.click = () => {};
    try {
      await download('json', pair);
      const file = new File([exported!], 'seal.json', { type: 'application/json' });
      Object.defineProperty(file, 'text', {
        value: () => new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsText(exported!);
        }),
      });
      const imported = await read(file);
      expect(imported.b.p).toEqual(pair.b.p);
    } finally {
      await new Promise(resolve => setTimeout(resolve, 5));
      HTMLAnchorElement.prototype.click = click;
      delete (URL as unknown as { createObjectURL?: unknown }).createObjectURL;
      delete (URL as unknown as { revokeObjectURL?: unknown }).revokeObjectURL;
    }
  });

  it('supports independent radii even when equal, relink, synchronized reset, undo/redo, and immutable A', () => {
    let script: 'en' | 'ar' = 'en';
    function StudioHarness({ mode }: { mode: Mode }) {
      current = useProject(mode);
      const editorProps = {
        d: current.pair.b,
        set: current.edit,
        script,
        setScript: (s: 'en' | 'ar') => { script = s; },
        insert: () => {},
        clock: { t: 0, playing: false, loop: false },
        tick: () => {},
      };
      return React.createElement(
        'div',
        null,
        React.createElement(Edit, editorProps),
        React.createElement(Effects, editorProps),
      );
    }

    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(StudioHarness, { mode: 'mix' })));

    const linkCheckbox = host.querySelector<HTMLInputElement>('#ctl-linkRadii input[type="checkbox"]')!;
    const topRadiusNum = host.querySelector<HTMLInputElement>('#ctl-topRadius-num')!;
    const bottomRadiusNum = host.querySelector<HTMLInputElement>('#ctl-bottomRadius-num')!;
    const topStartNum = host.querySelector<HTMLInputElement>('#ctl-topStart-num')!;
    const bottomStartNum = host.querySelector<HTMLInputElement>('#ctl-bottomStart-num')!;

    expect(linkCheckbox.checked).toBe(true);
    expect(host.querySelector('#ctl-topDirection [data-focus-primary="true"]')).not.toBeNull();
    expect(host.querySelector('#ctl-bottomDirection [data-focus-primary="true"]')).not.toBeNull();
    expect(host.querySelector('#ctl-arBottom [data-focus-primary="true"]')).not.toBeNull();

    // Unlink while radii are equal (75 === 75)
    act(() => { linkCheckbox.click(); });
    expect(current.pair.b.p.linkRadii).toBe(0);
    expect(linkCheckbox.checked).toBe(false);

    // Change topRadius independently
    act(() => { setInputValue(topRadiusNum, '110'); });
    expect(current.pair.b.p.topRadius).toBe(110);
    expect(current.pair.b.p.bottomRadius).toBe(75);
    expect(current.pair.a.p.topRadius).toBe(55);

    // Set bottomRadius to 110 (now equal to topRadius) -> linkRadii must stay 0
    act(() => { setInputValue(bottomRadiusNum, '110'); });
    expect(current.pair.b.p.linkRadii).toBe(0);

    // Changing topRadius again must still be independent even at equal radii
    act(() => { setInputValue(topRadiusNum, '88'); });
    expect(current.pair.b.p.topRadius).toBe(88);
    expect(current.pair.b.p.bottomRadius).toBe(110);

    // Reset bottomRadius while unlinked -> only bottomRadius resets
    const bottomReset = host.querySelector<HTMLButtonElement>('#ctl-bottomRadius .ctl-reset')!;
    act(() => { setInputValue(bottomRadiusNum, '65'); });
    act(() => { bottomReset.click(); });
    expect(current.pair.b.p.bottomRadius).toBe(110);
    expect(current.pair.b.p.topRadius).toBe(88);
    expect(current.pair.b.p.linkRadii).toBe(0);

    // Change start angle and direction independently
    act(() => { setInputValue(topStartNum, '-45'); });
    act(() => { setInputValue(bottomStartNum, '135'); });
    const topCcw = host.querySelectorAll<HTMLButtonElement>('#ctl-topDirection .ctl-seg button')[1];
    act(() => {
      topCcw.focus();
      expect(document.activeElement).toBe(topCcw);
      topCcw.click();
    });
    expect(current.pair.b.p.topStart).toBe(-45);
    expect(current.pair.b.p.bottomStart).toBe(135);
    expect(current.pair.b.p.topDirection).toBe(-1);
    expect(current.pair.b.p.bottomDirection).toBe(-1);

    // Undo / redo
    act(() => { current.act('undo'); });
    expect(current.pair.b.p.topDirection).toBe(1);
    act(() => { current.act('redo'); });
    expect(current.pair.b.p.topDirection).toBe(-1);

    // Relink -> synchronizes only radii, leaves start angles & directions intact
    act(() => { linkCheckbox.click(); });
    expect(current.pair.b.p.linkRadii).toBe(1);
    expect(current.pair.b.p.topRadius).toBe(current.pair.b.p.radius);
    expect(current.pair.b.p.bottomRadius).toBe(current.pair.b.p.radius);
    expect(current.pair.b.p.topStart).toBe(-45);
    expect(current.pair.b.p.bottomStart).toBe(135);
    expect(current.pair.b.p.topDirection).toBe(-1);

    // Synchronized reset when linked
    const topReset = host.querySelector<HTMLButtonElement>('#ctl-topRadius .ctl-reset')!;
    act(() => { topReset.click(); });
    expect(current.pair.b.p.radius).toBe(defaults.radius);
    expect(current.pair.b.p.topRadius).toBe(defaults.topRadius);
    expect(current.pair.b.p.bottomRadius).toBe(defaults.bottomRadius);
    expect(current.pair.b.p.topStart).toBe(-45);

    // A remains immutable
    expect(current.pair.a).toEqual(seed('mix').a);
  });

  it('allows assigning Arabic to bottom arc in Mixed and Arabic modes and typing Arabic in lower run', () => {
    function ModeHarness({ mode }: { mode: Mode }) {
      current = useProject(mode);
      const editorProps = {
        d: current.pair.b,
        set: current.edit,
        script: 'ar' as const,
        setScript: () => {},
        insert: () => {},
        clock: { t: 0, playing: false, loop: false },
        tick: () => {},
      };
      return React.createElement(
        'div',
        null,
        React.createElement(Edit, editorProps),
        React.createElement(Effects, editorProps),
      );
    }

    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);

    // Mixed mode
    act(() => root.render(React.createElement(ModeHarness, { mode: 'mix' })));
    const mixButtons = host.querySelectorAll<HTMLButtonElement>('#ctl-arBottom .ctl-seg button');
    expect(mixButtons.length).toBe(2);
    act(() => { mixButtons[1].click(); });
    expect(current.pair.b.p.arBottom).toBe(1);

    const arTextarea = host.querySelector<HTMLTextAreaElement>('#ctl-text-ar')!;
    expect(arTextarea.getAttribute('lang')).toBe('ar');
    expect(arTextarea.getAttribute('dir')).toBe('rtl');
    act(() => { setInputValue(arTextarea, 'نَسِيمُ البَحْرِ'); });
    expect(current.pair.b.ar.text).toBe('نَسِيمُ البَحْرِ');
    expect(current.pair.b.en.text).toBe('WAVE');

    // Arabic mode
    act(() => root.render(React.createElement(ModeHarness, { mode: 'ar' })));
    const arButtons = host.querySelectorAll<HTMLButtonElement>('#ctl-arBottom .ctl-seg button');
    expect(arButtons.length).toBe(2);
    act(() => { arButtons[1].click(); });
    expect(current.pair.b.p.arBottom).toBe(1);
    const singleArTextarea = host.querySelector<HTMLTextAreaElement>('#ctl-text')!;
    expect(singleArTextarea.getAttribute('lang')).toBe('ar');
    expect(singleArTextarea.getAttribute('dir')).toBe('rtl');

    // English mode hides arBottom
    act(() => root.render(React.createElement(ModeHarness, { mode: 'en' })));
    expect(host.querySelector('#ctl-arBottom')).toBeNull();
  });
});
