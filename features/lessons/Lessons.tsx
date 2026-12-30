import { useState } from 'react';
import { type Doc, type Mode, type Preset } from '../../shared/model';
import { Proof } from '../proof/Proof';
import { briefCopy, briefs, lessons, links } from './data';
import statusLedger from './status.json';
import './lessons.css';

function StudyPanel({ mode }: { mode: Mode }) {
  const [phase, setPhase] = useState(0);
  if (mode === 'en') {
    const straight = structuredClone(briefs.en.doc); straight.fx = 'straight';
    const crest = structuredClone(briefs.en.doc); crest.fx = 'wave'; crest.p.amplitude = 12; crest.p.wavelength = 210; crest.p.phase = phase;
    return <section className="lesson-study" aria-label="WAVE straight and adjustable crest">
      <div className="lesson-study-head"><div><p className="lesson-kicker">01 / LEGIBILITY</p><h2>WAVE / straight ↔ crest</h2></div><label className="lesson-slider">Crest phase <input aria-label="Wave crest phase" type="range" min="-90" max="90" value={phase} onChange={(e) => setPhase(Number(e.target.value))} /></label></div>
      <div className="lesson-study-proofs"><div><span>STRAIGHT</span><Proof d={straight} /></div><div><span>ADJUSTABLE WAVE</span><Proof d={crest} /></div></div>
      <p className="lesson-study-note">Move the crest through the V and inspect the nearest pair before choosing a saved version.</p>
    </section>;
  }
  if (mode === 'ar') {
    const contexts = [['منفردة', 'م'], ['أول الكلمة', 'مِلْح'], ['وسط الكلمة', 'قَمَر'], ['آخر الكلمة', 'نَجْم']];
    return <section className="lesson-study lesson-contexts" lang="ar" dir="rtl" aria-label="مواضع الميم الأربعة">
      <div className="lesson-study-head"><div><p className="lesson-kicker">02 / سياق الحرف</p><h2>الميم في أربعة مواضع</h2></div><span>من اليمين إلى اليسار</span></div>
      <div className="lesson-context-grid">{contexts.map(([label, text]) => { const d = structuredClone(briefs.ar.doc); d.fx = 'straight'; d.ar.text = text; return <article key={label}><span>{label}</span><Proof d={d} highlight="م" /></article>; })}</div>
      <p className="lesson-study-note">تظلّ كل كلمة متصلة ومشكّلة كاملة؛ يوضّح التحديد موضع الميم دون فصل الحروف.</p>
    </section>;
  }
  return <MixSign />;
}

function MixSign() {
  const [doc, setDoc] = useState<Doc>(() => structuredClone(briefs.mix.doc));
  const [cover, setCover] = useState<'none' | 'en' | 'ar'>('none');
  const [distance, setDistance] = useState(1);
  const updateRun = (script: 'en' | 'ar', key: 'size' | 'leading' | 'baseline' | 'weight' | 'text', value: number | string) => setDoc((old) => ({ ...old, [script]: { ...old[script], [key]: value } }));
  const view = structuredClone(doc);
  if (cover === 'en') view.en.text = '';
  if (cover === 'ar') view.ar.text = '';
  if (cover !== 'none') view.inline = '';
  return <section className="lesson-study mix-sign-study" aria-label="Editable bilingual sign">
    <div className="lesson-study-head"><div><p className="lesson-kicker">03 / ONE SIGN, TWO READINGS</p><h2>Gate · بوابة · <bdi dir="ltr">B-12</bdi> <span aria-label="right-pointing destination arrow">→</span></h2></div><label className="lesson-slider">Viewing distance <input aria-label="Viewing distance" type="range" min="0.75" max="1.5" step="0.05" value={distance} onChange={(e) => setDistance(Number(e.target.value))} /></label></div>
    <div className="mix-sign-proof" style={{ transform: `scale(${1 / distance})` }}><Proof d={view} /></div>
    <label className="mix-inline">Inline mixed text<input dir="auto" value={doc.inline} onChange={e => setDoc({ ...doc, inline: e.target.value })} /></label>
    <div className="mix-sign-controls">
      <fieldset><legend>English · IBM Plex Sans</legend>
        <label className="mix-text">English text<input aria-label="English text" value={doc.en.text} onChange={e => updateRun('en', 'text', e.target.value)} /></label>
        <label>Weight<input aria-label="English weight" type="range" min="100" max="700" step="100" value={doc.en.weight} onChange={e => updateRun('en', 'weight', Number(e.target.value))} /></label>
        <label>Size <input aria-label="English size" type="range" min="24" max="88" value={doc.en.size} onChange={(e) => updateRun('en', 'size', Number(e.target.value))} /></label><label>Leading <input aria-label="English leading" type="range" min="1" max="2" step="0.05" value={doc.en.leading} onChange={(e) => updateRun('en', 'leading', Number(e.target.value))} /></label><label>Baseline <input aria-label="English baseline" type="range" min="-40" max="40" value={doc.en.baseline} onChange={(e) => updateRun('en', 'baseline', Number(e.target.value))} /></label></fieldset>
      <fieldset lang="ar" dir="rtl"><legend>العربية · IBM Plex Sans Arabic</legend>
        <label className="mix-text">النص العربي<input aria-label="Arabic text" value={doc.ar.text} onChange={e => updateRun('ar', 'text', e.target.value)} /></label>
        <label>الوزن<input aria-label="Arabic weight" type="range" min="100" max="700" step="100" value={doc.ar.weight} onChange={e => updateRun('ar', 'weight', Number(e.target.value))} /></label>
        <label>الحجم <input aria-label="Arabic size" type="range" min="24" max="88" value={doc.ar.size} onChange={(e) => updateRun('ar', 'size', Number(e.target.value))} /></label><label>تباعد السطر <input aria-label="Arabic leading" type="range" min="1" max="2" step="0.05" value={doc.ar.leading} onChange={(e) => updateRun('ar', 'leading', Number(e.target.value))} /></label><label>خط الأساس <input aria-label="Arabic baseline" type="range" min="-40" max="40" value={doc.ar.baseline} onChange={(e) => updateRun('ar', 'baseline', Number(e.target.value))} /></label></fieldset>
    </div>
    <div className="lesson-actions"><button type="button" aria-label="Swap language order · ترتيب اللغتين" onClick={() => setDoc((old) => ({ ...old, layout: old.layout === 'en' ? 'ar' : 'en' }))}>Swap language order · ترتيب اللغتين</button><button type="button" aria-pressed={cover !== 'none'} onClick={() => setCover((old) => old === 'none' ? 'ar' : old === 'ar' ? 'en' : 'none')}>Cover one script</button></div>
    <div className="lesson-narrow-tests"><div><b>Where is gate (B-12)?</b><span lang="ar" dir="rtl">أين البوابة (<bdi dir="ltr">B-12</bdi>)؟</span></div><div className="lesson-wrap-test" lang="ar" dir="rtl">أين البوابة (<bdi dir="ltr">B-12</bdi>)؟ — Where is gate (<bdi dir="ltr">B-12</bdi>)?</div><small>Check parentheses, hyphen, both question marks, wrapping and copy order at narrow width.</small></div>
  </section>;
}

export function Lessons({ mode, open }: { mode: Mode; open: (x: Preset) => void }) {
  const entries = lessons.filter((lesson) => lesson.mode === mode);
  const arabic = mode === 'ar';
  const ledger = statusLedger as Record<string, { status: number | null; date: string; note: string }>;
  const name = mode === 'en' ? 'English resources' : mode === 'ar' ? 'مراجع الحروف العربية' : 'English + العربية';
  const fontStrip = mode === 'en' ? ['Bodoni Moda', 'Inter', 'Roboto Flex'] : mode === 'ar' ? ['Amiri', 'Noto Naskh Arabic', 'Noto Kufi Arabic'] : ['IBM Plex Sans', 'IBM Plex Sans Arabic'];
  const fontLinks: Record<string, string> = {
    'Bodoni Moda': links['fonts-bodoni-moda'], Inter: links['fonts-inter'], 'Roboto Flex': links['fonts-roboto-flex'],
    Amiri: links['fonts-amiri'], 'Noto Naskh Arabic': links['fonts-noto-naskh'], 'Noto Kufi Arabic': links['fonts-noto-kufi'],
    'IBM Plex Sans': links['fonts-ibm-plex'], 'IBM Plex Sans Arabic': links['fonts-ibm-arabic'],
  };
  return <section className={`lesson-book lesson-book-${mode}`} lang={mode === 'mix' ? undefined : mode} dir={mode === 'ar' ? 'rtl' : 'ltr'} aria-labelledby="lesson-title">
    <header className="lesson-book-head">
      <div><p className="lesson-kicker">ORBIT / مَدَار · FIELD NOTES</p><h1 id="lesson-title">{name}</h1></div>
      <span className="lesson-index">{mode === 'en' ? '01' : mode === 'ar' ? '02' : '03'} / 03</span>
    </header>
    <div className="lesson-feature" aria-label={arabic ? 'مثال حي' : 'Live specimen'}>
      <Proof d={briefs[mode].doc} />
      <div className="lesson-feature-caption"><span>{arabic ? 'مثال قابل للتحرير' : mode === 'mix' ? 'EDITABLE SPECIMEN / عيّنة قابلة للتحرير' : 'LIVE SPECIMEN'}</span><button type="button" onClick={() => open(briefs[mode])}>{arabic ? 'افتحي في مساحة التدريب' : 'Try this brief in Practice Space'}</button></div>
    </div>
    <StudyPanel mode={mode} />
    <div className="lesson-section-heading"><span>{arabic ? 'مراجع مختارة' : 'Selected references'}</span><span>{String(entries.length).padStart(2, '0')} SOURCES</span></div>
    <ol className="lesson-list">
      {entries.map((lesson, index) => {
        const status = ledger[lesson.url];
        const unavailable = !status || status.status === null || status.status >= 400;
        const source = arabic ? 'افتحي المرجع' : 'Open source';
        const tryLabel = arabic ? 'جرّبي في مساحة التدريب' : 'Try in Practice Space';
        return <li className="lesson-entry" data-lesson={lesson.id} key={lesson.id}>
          <span className="lesson-number">{String(index + 1).padStart(2, '0')}</span>
          <div className="lesson-entry-main">
            <div className="lesson-entry-title"><h2>{lesson.title}</h2><span>{lesson.author}</span></div>
            <div className="lesson-meta"><span>{lesson.language}</span><span>{lesson.format}</span></div>
            <p className="lesson-question">{lesson.question}</p>
            {lesson.prompt && <p className="lesson-prompt" lang={arabic ? 'ar' : 'ar'} dir="rtl">{lesson.prompt}</p>}
            <p className="lesson-task">{lesson.task}</p>
            {lesson.taskAr && <p className="lesson-prompt" lang="ar" dir="rtl">{lesson.taskAr}</p>}
            <div className="lesson-actions">
              <a href={lesson.url} target="_blank" rel="noopener noreferrer">{source}<span aria-hidden="true"> ↗</span></a>
              <button type="button" onClick={() => open(lesson.preset)}>{tryLabel}</button>
            </div>
            {unavailable && <p className="lesson-unavailable" role="status">{arabic
              ? (status?.status !== null && status?.status !== undefined
                ? `أعاد هذا المرجع حالة HTTP ${status.status}. يبقى التمرين متاحًا.`
                : `تعذّر التحقق من توفر هذا المرجع${status?.note ? ` (${status.note})` : ''}. يبقى التمرين متاحًا.`)
              : (status?.status !== null && status?.status !== undefined
                ? `This source returned HTTP ${status.status}. The exercise remains usable.`
                : `This source could not be verified as available${status?.note ? ` (${status.note})` : ''}. The exercise remains usable.`)}</p>}
            <small className="lesson-check">{status
              ? `${arabic ? 'فُحص في' : 'Checked'} ${status.date}${status.status !== null ? ` · HTTP ${status.status}` : ` · ${arabic ? 'غير متحقق' : 'Unverified'}`}${status.note ? ` · ${status.note}` : ''}`
              : (arabic ? 'غير متحقق · غير مدرج في سجل الروابط' : 'Unverified · not in link ledger')}</small>
          </div>
        </li>;
      })}
    </ol>
    <section className="lesson-strip" aria-labelledby="lesson-fonts-title">
      <div><p className="lesson-kicker">FONT STRIP</p><h2 id="lesson-fonts-title">{arabic ? 'جرّبي هذه العائلات' : 'Try these families'}</h2></div>
      <div className="lesson-fonts">{fontStrip.map((font) => {
        const fontUrl = fontLinks[font];
        const fontStatus = ledger[fontUrl];
        const fontUnavailable = !fontStatus || fontStatus.status === null || fontStatus.status >= 400;
        const fontDir = font.includes('Arabic') || ['Amiri', 'Noto Kufi Arabic', 'Noto Naskh Arabic'].includes(font) ? 'rtl' : 'ltr';
        return <div key={font} className={`lesson-font-item${fontUnavailable ? ' is-unavailable' : ''}`}>
          <a href={fontUrl} target="_blank" rel="noopener noreferrer" dir={fontDir}>{font}<span>↗</span></a>
          <small className="lesson-font-status" role={fontUnavailable ? 'status' : undefined}>
            {fontStatus
              ? `${arabic ? 'فُحص في' : 'Checked'} ${fontStatus.date}${fontStatus.status !== null ? ` · HTTP ${fontStatus.status}` : ` · ${arabic ? 'غير متحقق' : 'Unverified'}`}${fontUnavailable && fontStatus.note ? ` · ${fontStatus.note}` : ''}`
              : (arabic ? 'غير متحقق · غير مدرج في سجل الروابط' : 'Unverified · not in link ledger')}
          </small>
        </div>;
      })}</div>
    </section>
    <section className="lesson-brief" aria-labelledby="lesson-brief-title">
      <div><p className="lesson-kicker">{arabic ? 'تطبيق عملي' : 'HANDS-ON BRIEF'}</p><h2 id="lesson-brief-title">{mode === 'mix' ? 'One sign, two readings | لوحة واحدة بقراءتين' : mode === 'en' ? 'Poster at two sizes' : 'كيف تتغيّر الميم؟'}</h2></div>
      <ol>{briefCopy[mode].map((line) => <li key={line}>{line}</li>)}</ol>
      <button type="button" onClick={() => open(briefs[mode])}>{arabic ? 'ابدئي التمرين' : 'Open the exercise'}</button>
    </section>
  </section>;
}
