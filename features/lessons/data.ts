import { seed, type Doc, type Mode, type Preset } from '../../shared/model';

export interface Lesson {
  id: string;
  mode: Mode;
  title: string;
  author: string;
  language: string;
  format: string;
  url: string;
  question: string;
  prompt?: string;
  task: string;
  taskAr?: string;
  preset: Preset;
}

function preset(mode: Mode, focus: string, values: Partial<Pick<Doc, 'fx' | 'layout' | 'inline'>> & { en?: string; ar?: string; enFont?: string; arFont?: string } = {}): Preset {
  const pair = seed(mode);
  const doc = pair.b;
  if (values.en !== undefined) doc.en.text = values.en;
  if (values.ar !== undefined) doc.ar.text = values.ar;
  if (values.enFont) doc.en.font = values.enFont;
  if (values.arFont) doc.ar.font = values.arFont;
  doc.fx = values.fx ?? "straight";
  if (values.layout) doc.layout = values.layout;
  if (values.inline !== undefined) doc.inline = values.inline;
  doc.lesson = focus;
  return { doc, focus };
}

const en: Lesson[] = [
  { id: 'en-kern', mode: 'en', title: 'Kern Type', author: 'Method of Action', language: 'English', format: 'Interactive kerning exercise', url: 'https://type.method.ac/', question: 'Where does the space between WA and AV feel tightest?', task: 'Set WAVE with the first and last letters anchored. Adjust the middle letters, inspect WA and AV, then compare with one tracking change across the word.', preset: preset('en', 'pairs', { en: 'WAVE' }) },
  { id: 'en-inter', mode: 'en', title: 'Inter specimens', author: 'Rasmus Andersson', language: 'English', format: 'Typeface specimen', url: 'https://rsms.me/inter/', question: 'Which setting keeps the decimal points aligned?', task: 'Set 11.00 and 88.00 in two price rows. Compare proportional and tabular figures.', preset: preset('en', 'features', { en: '11.00\n88.00', enFont: 'Inter' }) },
  { id: 'en-dashes', mode: 'en', title: 'Hyphens and dashes', author: 'Matthew Butterick', language: 'English', format: 'Typography reference', url: 'https://practicaltypography.com/hyphens-and-dashes.html', question: 'Which mark expresses a range, a compound or a break?', task: 'Set “after-party”, “7–9 pm” and “Tonight — live”. Name the job each mark performs.', preset: preset('en', 'text', { en: '“after-party” · “7–9 pm” · “Tonight — live”' }) },
  { id: 'en-space-type', mode: 'en', title: 'Space Type Generator', author: 'Kiel Mutschelknaus', language: 'English', format: 'Interactive type tool', url: 'https://spacetypegenerator.com/', question: 'At what viewing angle does a letter first disappear?', task: 'Wrap WAVE around a cylinder, then a ribbon. Find the viewing angle where a letter first disappears.', preset: preset('en', 'cylinderRadius', { en: 'WAVE', fx: 'cylinder' }) },
];

const ar: Lesson[] = [
  { id: 'ar-ruqaa', mode: 'ar', title: 'الرقعة عند سلطان المقطري', author: 'هبة ستوديو', language: 'العربية', format: 'مقال ومقابلة', url: 'https://hibastudio.com/sultan-maqtari/', question: 'كيف تغيّر النهايات إيقاع الوصلة؟', task: 'اقرئي حديثه عن نهايات الحروف. اختاري وصلة واحدة وارسميها بطريقتين. قارني انسياب الخط في النسختين.', preset: preset('ar', 'text', { ar: 'مِلْح · قَمَر · نَجْم' }) },
  { id: 'ar-digital-type', mode: 'ar', title: 'صناعة الخطوط الرقمية | الملحق الأول', author: 'الملحق الأول', language: 'العربية', format: 'ملف PDF تعليمي', url: 'https://arabictype.wordpress.com/wp-content/uploads/2015/07/manual-appendix-12-jul-2015.pdf#page=1', question: 'أين تشغل الحركات مساحة فوق السطر وتحته؟', task: 'حدّدي مساحة الحركات فوق السطر وتحته. غيّري تباعد السطور وراقبي مواضع التداخل.', preset: preset('ar', 'leading', { ar: 'نَسِيمُ البَحْرِ' }) },
  { id: 'ar-square-kufi', mode: 'ar', title: 'تشريح الخط الكوفي التربيعي', author: 'هبة ستوديو', language: 'العربية', format: 'دراسة رسمية', url: 'https://hibastudio.com/square_kufi__anatomy/', question: 'كيف يتغيّر الفراغ الداخلي حين يتحرك الحرف على الشبكة؟', task: 'ارسمي حرفًا على شبكة مربعات. غيّري موضعه وقارني الفراغ الداخلي في الرسمين.', preset: preset('ar', 'grid', { ar: 'نسيم', fx: 'straight' }) },
  { id: 'ar-kashida', mode: 'ar', title: 'ضبط النص بالكشيدة', author: 'أدوبي', language: 'العربية', format: 'دليل استخدام', url: 'https://helpx.adobe.com/mena_ar/indesign/desktop/language-and-proofing/arabic-and-hebrew/justify-arabic-text.html', question: 'أي النسختين تحافظ على إيقاع المسافات بين الكلمات؟', task: 'قارني سطرًا بكشيدة قصيرة وآخر من دونها. أيهما يحافظ على إيقاع المسافات بين الكلمات؟', preset: preset('ar', 'elongation', { ar: 'مَوْجَة', arFont: 'IBM Plex Sans Arabic' }) },
];

const mix: Lesson[] = [
  { id: 'mix-anatomy', mode: 'mix', title: 'Arabic Type Anatomy & Typographic Terms', author: '29LT', language: 'English + العربية', format: 'مقال / Article', url: 'https://blog.29lt.com/2015/07/30/arabic-type-anatomy-typographic-terms/', question: 'What gives each script its apparent size?', prompt: 'ما الذي يمنح كل خط حجمه البصري؟', task: 'Compare the Latin x-height with the levels that give an Arabic word its apparent size.', taskAr: 'قارني ارتفاع الحروف اللاتينية الصغيرة بمستويات الحروف العربية وحدّدي ما يؤثر في الحجم البصري.', preset: preset('mix', 'size', { en: 'x-height', ar: 'مِلْح', layout: 'side' }) },
  { id: 'mix-aisha', mode: 'mix', title: 'Aisha', author: 'Titus Nemeth', language: 'English + العربية', format: 'Typeface project', url: 'https://tntypography.eu/projects/aisha/', question: 'Which visual quality do the two scripts share?', prompt: 'ما الصفة البصرية المشتركة بين الخطين؟', task: 'Find one shared quality in the two scripts. Recreate it with another font pair.', taskAr: 'اختاري صفة بصرية مشتركة بين الخطين وجرّبي تحقيقها بزوج آخر.', preset: preset('mix', 'font', { en: 'Aisha', ar: 'عائشة', layout: 'stack' }) },
  { id: 'mix-rta', mode: 'mix', title: 'Dubai RTA corporate typeface', author: '29LT', language: 'English + العربية', format: 'هوية مؤسسية / Identity case study', url: 'https://blog.29lt.com/2016/11/13/rta-dubai-corporate-typeface/', question: 'Can you still find the destination with one language hidden?', prompt: 'هل تبقى الوجهة واضحة عند إخفاء إحدى اللغتين؟', task: 'Hide one language on a sign. Can you still tell where to go?', taskAr: 'غطّي إحدى اللغتين. هل ما زالت الوجهة واضحة؟', preset: preset('mix', 'layout', { en: 'Gate B-12', ar: 'بوابة B-12', layout: 'side' }) },
  { id: 'mix-bidi', mode: 'mix', title: 'Inline bidirectional examples', author: 'W3C', language: 'English + العربية', format: 'Markup reference', url: 'https://www.w3.org/International/articles/inline-bidi-markup/bidi_examples.en.html', question: 'Where do the code, punctuation and question marks land?', prompt: 'أين تظهر الشفرة وعلامات الترقيم والاستفهام؟', task: 'Use examples 2 and 6 to check numbers and punctuation across a change of direction.', taskAr: 'اختبري موضع الأرقام وعلامات الترقيم عند تغيّر اتجاه الكتابة.', preset: preset('mix', 'inline', { en: 'Where is gate (B-12)?', ar: 'أين البوابة (B-12)؟', inline: 'Where is gate (B-12)? أين البوابة (B-12)؟', layout: 'side' }) },
];

export const lessons: Lesson[] = [...en, ...ar, ...mix];
for (const lesson of lessons) lesson.preset.doc.lesson = lesson.id;

export const briefs: Record<Mode, Preset> = {
  en: preset('en', 'amplitude', { en: 'WAVE · Doors 7–9 pm', fx: 'wave' }),
  ar: preset('ar', 'radius', { ar: 'نَسِيمُ البَحْرِ', fx: 'arc' }),
  mix: preset('mix', 'layout', { en: 'Gate', ar: 'بوابة', inline: 'Gate · بوابة · B-12 →', layout: 'ar' }),
};
briefs.en.doc.lesson = 'brief-en-poster';
briefs.ar.doc.lesson = 'brief-ar-meem';
briefs.mix.doc.lesson = 'brief-mix-sign';

export const briefCopy: Record<Mode, string[]> = {
  en: ['Make a concert poster with WAVE and “Doors 7–9 pm”. Compare the title at poster and phone sizes. Move the wave crest across the V and save the last version that still reads at a glance.', 'Include one close-up of the pair you adjusted and one small full composition.'],
  ar: ['كيف تتغيّر الميم؟ تتبّعي دخول الخط إلى الميم وخروجه منها في «مِلْح» و«قَمَر» و«نَجْم».', 'اكتبي «نَسِيمُ البَحْرِ» بالنسخ على قوس. زيدي الانحناء تدريجيًا وراقبي المسافة بين كسرة السين ونقطتَي الياء. احفظي آخر نسخة واضحة.', 'ارسمي «نسيم» بالكوفي التربيعي داخل مربع. غيّري مسار السطر مع الحفاظ على ترتيب الحروف ووضوح النقط. هل يمكن قراءة الكلمة من دون تلميح؟'],
  mix: ['One sign, two readings | لوحة واحدة بقراءتين', 'Build two versions of a sign with “Gate”, «بوابة», B-12 and a right-pointing arrow. Swap the language order while preserving the physical direction. Start with IBM Plex Sans and IBM Plex Sans Arabic. Test at a distance.', 'Cover one script and ask for the gate code and direction. Keep B-12 isolated as a left-to-right run; check parentheses, hyphen, question marks, wrapping and copy/paste order.'],
};

export const links: Record<string, string> = {
  'lesson-en-kern': en[0].url, 'lesson-en-inter': en[1].url, 'lesson-en-dashes': en[2].url, 'lesson-en-space-type': en[3].url,
  'lesson-ar-ruqaa': ar[0].url, 'lesson-ar-digital-type': ar[1].url, 'lesson-ar-square-kufi': ar[2].url, 'lesson-ar-kashida': ar[3].url,
  'lesson-mix-anatomy': mix[0].url, 'lesson-mix-aisha': mix[1].url, 'lesson-mix-rta': mix[2].url, 'lesson-mix-bidi': mix[3].url,
  'arb-home': 'https://arbfonts.com/', 'arb-naskh': 'https://arbfonts.com/naskh-arabic-fonts', 'arb-kufi': 'https://arbfonts.com/kufi-arabic-fonts',
  'arb-ruqaa': 'https://arbfonts.com/ruqaa-arabic-fonts', 'arb-thuluth': 'https://arbfonts.com/arabic-thuluth-fonts', 'arb-diwani': 'https://arbfonts.com/diwany-arabic-fonts', 'arb-maghrebi': 'https://arbfonts.com/arabic-fonts-magrebi',
  'inspect-glyph': 'https://opentype.js.org/glyph-inspector.html', 'inspect-features': 'https://learn.microsoft.com/en-us/typography/opentype/spec/featurelist', 'inspect-unicode-arabic': 'https://www.unicode.org/Public/18.0.0/charts/nameslist/0600/', 'inspect-unicode-punctuation': 'https://www.unicode.org/Public/18.0.0/charts/nameslist/2000/',
  'fonts-library': 'https://fonts.google.com/', 'fonts-bodoni-moda': 'https://fonts.google.com/specimen/Bodoni+Moda', 'fonts-inter': 'https://fonts.google.com/specimen/Inter', 'fonts-roboto-flex': 'https://fonts.google.com/specimen/Roboto+Flex',
  'fonts-amiri': 'https://fonts.google.com/specimen/Amiri', 'fonts-noto-naskh': 'https://fonts.google.com/noto/specimen/Noto+Naskh+Arabic', 'fonts-noto-kufi': 'https://fonts.google.com/noto/specimen/Noto+Kufi+Arabic', 'fonts-ibm-plex': 'https://fonts.google.com/specimen/IBM+Plex+Sans', 'fonts-ibm-arabic': 'https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic',
  'impl-alreq': 'https://www.w3.org/TR/alreq/', 'impl-bidi': 'https://www.w3.org/International/articles/inline-bidi-markup/', 'impl-harfbuzz': 'https://harfbuzz.github.io/what-is-harfbuzz.html', 'impl-google-fonts': 'https://developers.google.com/fonts/docs/developer_api', 'impl-variable-fonts': 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Fonts/Variable_fonts', 'impl-keyboard': 'https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html', 'impl-reflow': 'https://www.w3.org/WAI/WCAG22/Understanding/reflow.html', 'impl-motion': 'https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html', 'impl-svg-textpath': 'https://www.w3.org/TR/SVG2/text.html#TextPathElement', 'impl-axis-praxis': 'https://www.axis-praxis.org/',
};
