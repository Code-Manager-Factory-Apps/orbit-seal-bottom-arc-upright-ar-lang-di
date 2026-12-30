export type TrayId = 'context' | 'ligatures' | 'punctuation' | 'numbers' | 'symbols';

export interface TrayItem {
  id: string;
  text: string;
  script: 'en' | 'ar';
  labelEn: string;
  labelAr: string;
  noteEn: string;
  noteAr: string;
  highlightChar?: string;
}

export interface TrayDef {
  id: TrayId;
  titleEn: string;
  titleAr: string;
  promptEn: string;
  promptAr: string;
  items: TrayItem[];
}

export interface UnicodeEntry {
  cp: number;
  hex: string;
  char: string;
  name: string;
  nameAr: string;
  script: 'en' | 'ar' | 'common';
  category: string;
}

export const TRAYS: TrayDef[] = [
  {
    id: 'context',
    titleEn: 'Context',
    titleAr: 'السياق',
    promptEn: 'See how U+0645 changes glyph form with its neighbours while keeping the word intact.',
    promptAr: 'راقبي كيف يتغيّر شكل الميم (U+0645) مع جيرانها من دون تفكيك الكلمة.',
    items: [
      {
        id: 'meem-isol',
        text: 'م',
        script: 'ar',
        labelEn: 'Isolated م (U+0645)',
        labelAr: 'منفردة: م (U+0645)',
        noteEn: 'Standalone isolated form',
        noteAr: 'الشكل المنفرد',
        highlightChar: 'م',
      },
      {
        id: 'meem-init',
        text: 'مِلْح',
        script: 'ar',
        labelEn: 'Initial: مِلْح',
        labelAr: 'أول الكلمة: مِلْح',
        noteEn: 'Initial Meem with kasra below and sukun on lam',
        noteAr: 'ميم ابتدائية مع كسرة وسكون على اللام',
        highlightChar: 'م',
      },
      {
        id: 'meem-medi',
        text: 'قَمَر',
        script: 'ar',
        labelEn: 'Medial: قَمَر',
        labelAr: 'وسط الكلمة: قَمَر',
        noteEn: 'Medial Meem joined on both sides',
        noteAr: 'ميم متوسطة متصلة من الجهتين',
        highlightChar: 'م',
      },
      {
        id: 'meem-fina',
        text: 'نَجْم',
        script: 'ar',
        labelEn: 'Final: نَجْم',
        labelAr: 'آخر الكلمة: نَجْم',
        noteEn: 'Final Meem after jeem',
        noteAr: 'ميم نهائية بعد الجيم',
        highlightChar: 'م',
      },
    ],
  },
  {
    id: 'ligatures',
    titleEn: 'Ligatures & Marks',
    titleAr: 'الليغاتور والحركات',
    promptEn: 'Toggle optional substitutions while keeping required Arabic shaping intact.',
    promptAr: 'بدّلي البدائل الاختيارية مع الحفاظ على التشكيل والربط العربي الإلزامي.',
    items: [
      {
        id: 'lig-fi',
        text: 'fi',
        script: 'en',
        labelEn: 'fi ligature',
        labelAr: 'وصلة fi',
        noteEn: 'Optional Latin liga substitution',
        noteAr: 'وصلة اختيارية (liga) في اللاتينية',
      },
      {
        id: 'lig-fl',
        text: 'fl',
        script: 'en',
        labelEn: 'fl ligature',
        labelAr: 'وصلة fl',
        noteEn: 'Optional Latin liga substitution',
        noteAr: 'وصلة اختيارية (liga) في اللاتينية',
      },
      {
        id: 'lig-la',
        text: 'لا',
        script: 'ar',
        labelEn: 'لا (Lam-Alef)',
        labelAr: 'لا (لام ألف)',
        noteEn: 'Required Arabic rlig ligature — never disabled',
        noteAr: 'وصلة عربية إلزامية (rlig) لا تُعطّل',
      },
      {
        id: 'mark-shadda',
        text: 'شَّ',
        script: 'ar',
        labelEn: 'شَّ (Shadda + Fatha)',
        labelAr: 'شَّ (شدّة وفتحة)',
        noteEn: 'Stacked mark-to-base and mark-to-mark positioning',
        noteAr: 'تموضع متراكم للحركات (mark / mkmk)',
      },
    ],
  },
  {
    id: 'punctuation',
    titleEn: 'Punctuation',
    titleAr: 'علامات الترقيم',
    promptEn: 'Compare script-specific marks, dashes, and a time range vs. a dimension.',
    promptAr: 'قارني علامات الترقيم في اللغتين، والشرطات، والمدى الزمني مقابل البعد الهندسي.',
    items: [
      { id: 'p-comma-en', text: ',', script: 'en', labelEn: 'Comma ,', labelAr: 'فاصلة لاتينية ,', noteEn: 'U+002C', noteAr: 'U+002C' },
      { id: 'p-comma-ar', text: '،', script: 'ar', labelEn: 'Arabic Comma ،', labelAr: 'فاصلة عربية ،', noteEn: 'U+060C', noteAr: 'U+060C' },
      { id: 'p-semi-en', text: ';', script: 'en', labelEn: 'Semicolon ;', labelAr: 'منقوطة لاتينية ;', noteEn: 'U+003B', noteAr: 'U+003B' },
      { id: 'p-semi-ar', text: '؛', script: 'ar', labelEn: 'Arabic Semicolon ؛', labelAr: 'منقوطة عربية ؛', noteEn: 'U+061B', noteAr: 'U+061B' },
      { id: 'p-q-en', text: '?', script: 'en', labelEn: 'Question ?', labelAr: 'استفهام لاتيني ?', noteEn: 'U+003F', noteAr: 'U+003F' },
      { id: 'p-q-ar', text: '؟', script: 'ar', labelEn: 'Arabic Question ؟', labelAr: 'استفهام عربي ؟', noteEn: 'U+061F', noteAr: 'U+061F' },
      { id: 'p-paren', text: '(B-12)', script: 'en', labelEn: 'Parentheses ( )', labelAr: 'أقواس ( )', noteEn: 'Mirrored in RTL unless isolated', noteAr: 'تنعكس في RTL ما لم تُعزل' },
      { id: 'p-quote-en', text: '“ORBIT”', script: 'en', labelEn: 'Quotation “ ”', labelAr: 'تنصيص “ ”', noteEn: 'U+201C / U+201D', noteAr: 'U+201C / U+201D' },
      { id: 'p-quote-ar', text: '«مَدَار»', script: 'ar', labelEn: 'Guillemets « »', labelAr: 'تنصيص عربي « »', noteEn: 'U+00AB / U+00BB', noteAr: 'U+00AB / U+00BB' },
      { id: 'p-hyphen', text: 'after-party', script: 'en', labelEn: 'Hyphen -', labelAr: 'واصلة -', noteEn: 'Compound word (U+002D)', noteAr: 'كلمة مركّبة (U+002D)' },
      { id: 'p-en', text: '7–9 pm', script: 'en', labelEn: 'En dash – (range)', labelAr: 'شرطة مدى –', noteEn: 'Time range (U+2013)', noteAr: 'مدى زمني (U+2013)' },
      { id: 'p-em', text: 'Tonight — live', script: 'en', labelEn: 'Em dash — (break)', labelAr: 'شرطة فصل —', noteEn: 'Editorial break (U+2014)', noteAr: 'فصل جملة (U+2014)' },
      { id: 'p-minus', text: '−12', script: 'en', labelEn: 'Minus −', labelAr: 'ناقص −', noteEn: 'Math minus (U+2212)', noteAr: 'علامة طرح (U+2212)' },
      { id: 'p-times', text: '12 × 18 cm', script: 'en', labelEn: 'Dimension ×', labelAr: 'بُعد ×', noteEn: 'Multiplication sign (U+00D7)', noteAr: 'علامة ضرب (U+00D7)' },
      { id: 'p-prime', text: '12′ 6″', script: 'en', labelEn: 'Prime ′ & ″', labelAr: 'علامتا ′ و ″', noteEn: 'Feet/minutes & inches/seconds (U+2032, U+2033)', noteAr: 'دقائق/ثوانٍ أو أقدام/بوصات' },
    ],
  },
  {
    id: 'numbers',
    titleEn: 'Numbers',
    titleAr: 'الأرقام',
    promptEn: 'Compare proportional vs. tabular figures and test which groups stay together when space is tight.',
    promptAr: 'قارني الأرقام النسبية والجدولية واختبري تماسك المجموعات عند ضيق المساحة.',
    items: [
      { id: 'n-pct-en', text: '12.5%', script: 'en', labelEn: '12.5%', labelAr: '12.5%', noteEn: 'Latin decimal & percent', noteAr: 'عشري ونسبة مئوية' },
      { id: 'n-pct-ar', text: '١٢٫٥٪', script: 'ar', labelEn: '١٢٫٥٪', labelAr: '١٢٫٥٪', noteEn: 'Arabic decimal separator (U+066B) & percent (U+066A)', noteAr: 'فاصل عشري عربي ونسبة مئوية' },
      { id: 'n-grp-en', text: '1,250', script: 'en', labelEn: 'Grouping 1,250', labelAr: 'فاصل آلاف 1,250', noteEn: 'Thousands grouping separator', noteAr: 'فاصل آلاف لاتيني' },
      { id: 'n-grp-ar', text: '١٬٢٥٠', script: 'ar', labelEn: 'Grouping ١٬٢٥٠', labelAr: 'فاصل آلاف ١٬٢٥٠', noteEn: 'Arabic thousands separator (U+066C)', noteAr: 'فاصل آلاف عربي (U+066C)' },
      { id: 'n-cur', text: '$48.00', script: 'en', labelEn: 'Currency $48.00', labelAr: 'عملة $48.00', noteEn: 'Test tabular alignment vs 88.00', noteAr: 'اختبري المحاذاة الجدولية' },
      { id: 'n-unit', text: '48 px', script: 'en', labelEn: 'Unit 48 px', labelAr: 'وحدة 48 px', noteEn: 'Value + unit wrapping test', noteAr: 'تماسك القيمة مع الوحدة' },
      { id: 'n-frac', text: '½ + ¾', script: 'en', labelEn: 'Fractions ½ ¾', labelAr: 'كسور ½ ¾', noteEn: 'Precomposed vs frac feature', noteAr: 'كسور جاهزة أو عبر frac' },
    ],
  },
  {
    id: 'symbols',
    titleEn: 'Symbols',
    titleAr: 'الرموز',
    promptEn: 'Check scale, baseline alignment, and preserve physical arrow direction in both scripts.',
    promptAr: 'تحقّقي من الحجم والمحاذاة، وحافظي على الاتجاه الفعلي للأسهم في كلا السياقين.',
    items: [
      { id: 's-copy', text: '©', script: 'en', labelEn: 'Copyright ©', labelAr: 'حقوق النشر ©', noteEn: 'U+00A9', noteAr: 'U+00A9' },
      { id: 's-reg', text: '®', script: 'en', labelEn: 'Registered ®', labelAr: 'مسجّلة ®', noteEn: 'U+00AE', noteAr: 'U+00AE' },
      { id: 's-tm', text: '™', script: 'en', labelEn: 'Trademark ™', labelAr: 'علامة تجارية ™', noteEn: 'U+2122', noteAr: 'U+2122' },
      { id: 's-amp', text: '&', script: 'en', labelEn: 'Ampersand &', labelAr: 'واو العطف اللاتينية &', noteEn: 'U+0026', noteAr: 'U+0026' },
      { id: 's-at', text: '@', script: 'en', labelEn: 'At sign @', labelAr: 'علامة @', noteEn: 'U+0040', noteAr: 'U+0040' },
      { id: 's-hash', text: '#', script: 'en', labelEn: 'Number sign #', labelAr: 'علامة #', noteEn: 'U+0023', noteAr: 'U+0023' },
      { id: 's-pm', text: '±', script: 'en', labelEn: 'Plus-minus ±', labelAr: 'زائد أو ناقص ±', noteEn: 'U+00B1', noteAr: 'U+00B1' },
      { id: 's-deg', text: '°', script: 'en', labelEn: 'Degree °', labelAr: 'درجة °', noteEn: 'U+00B0', noteAr: 'U+00B0' },
      { id: 's-r', text: '→', script: 'en', labelEn: 'Right arrow →', labelAr: 'سهم يمين →', noteEn: 'Physical direction (U+2192)', noteAr: 'اتجاه مكاني ثابت (U+2192)' },
      { id: 's-l', text: '←', script: 'en', labelEn: 'Left arrow ←', labelAr: 'سهم يسار ←', noteEn: 'Physical direction (U+2190)', noteAr: 'اتجاه مكاني ثابت (U+2190)' },
      { id: 's-ne', text: '↗', script: 'en', labelEn: 'North-east arrow ↗', labelAr: 'سهم قطري ↗', noteEn: 'Diagonal sign (U+2197)', noteAr: 'اتجاه قطري (U+2197)' },
    ],
  },
];

const entry = (cp: number, name: string, nameAr: string, script: 'en' | 'ar' | 'common', category: string): UnicodeEntry => ({
  cp,
  hex: cp.toString(16).toUpperCase().padStart(4, '0'),
  char: String.fromCodePoint(cp),
  name,
  nameAr,
  script,
  category,
});

export const UNICODE_INDEX: UnicodeEntry[] = [
  // Arabic letters & marks
  entry(0x0645, 'ARABIC LETTER MEEM', 'ميم', 'ar', 'Arabic Letter'),
  entry(0x0644, 'ARABIC LETTER LAM', 'لام', 'ar', 'Arabic Letter'),
  entry(0x0627, 'ARABIC LETTER ALEF', 'ألف', 'ar', 'Arabic Letter'),
  entry(0x0623, 'ARABIC LETTER ALEF WITH HAMZA ABOVE', 'ألف مهموزة فوق', 'ar', 'Arabic Letter'),
  entry(0x0625, 'ARABIC LETTER ALEF WITH HAMZA BELOW', 'ألف مهموزة تحت', 'ar', 'Arabic Letter'),
  entry(0x0628, 'ARABIC LETTER BEH', 'باء', 'ar', 'Arabic Letter'),
  entry(0x062A, 'ARABIC LETTER TEH', 'تاء', 'ar', 'Arabic Letter'),
  entry(0x0629, 'ARABIC LETTER TEH MARBUTA', 'تاء مربوطة', 'ar', 'Arabic Letter'),
  entry(0x062C, 'ARABIC LETTER JEEM', 'جيم', 'ar', 'Arabic Letter'),
  entry(0x062D, 'ARABIC LETTER HAH', 'حاء', 'ar', 'Arabic Letter'),
  entry(0x0631, 'ARABIC LETTER REH', 'راء', 'ar', 'Arabic Letter'),
  entry(0x0633, 'ARABIC LETTER SEEN', 'سين', 'ar', 'Arabic Letter'),
  entry(0x0634, 'ARABIC LETTER SHEEN', 'شين', 'ar', 'Arabic Letter'),
  entry(0x0639, 'ARABIC LETTER AIN', 'عين', 'ar', 'Arabic Letter'),
  entry(0x0641, 'ARABIC LETTER FEH', 'فاء', 'ar', 'Arabic Letter'),
  entry(0x0642, 'ARABIC LETTER QAF', 'قاف', 'ar', 'Arabic Letter'),
  entry(0x0643, 'ARABIC LETTER KAF', 'كاف', 'ar', 'Arabic Letter'),
  entry(0x0646, 'ARABIC LETTER NOON', 'نون', 'ar', 'Arabic Letter'),
  entry(0x0647, 'ARABIC LETTER HEH', 'هاء', 'ar', 'Arabic Letter'),
  entry(0x0648, 'ARABIC LETTER WAW', 'واو', 'ar', 'Arabic Letter'),
  entry(0x064A, 'ARABIC LETTER YEH', 'ياء', 'ar', 'Arabic Letter'),
  entry(0x0649, 'ARABIC LETTER ALEF MAKSURA', 'ألف مقصورة', 'ar', 'Arabic Letter'),
  entry(0x0621, 'ARABIC LETTER HAMZA', 'همزة', 'ar', 'Arabic Letter'),
  entry(0x0640, 'ARABIC TATWEEL', 'كشيدة / تطويل', 'ar', 'Arabic Joiner'),
  entry(0x064E, 'ARABIC FATHA', 'فتحة', 'ar', 'Arabic Mark'),
  entry(0x064F, 'ARABIC DAMMA', 'ضمة', 'ar', 'Arabic Mark'),
  entry(0x0650, 'ARABIC KASRA', 'كسرة', 'ar', 'Arabic Mark'),
  entry(0x0651, 'ARABIC SHADDA', 'شدّة', 'ar', 'Arabic Mark'),
  entry(0x0652, 'ARABIC SUKUN', 'سكون', 'ar', 'Arabic Mark'),
  entry(0x064B, 'ARABIC FATHATAN', 'تنوين فتح', 'ar', 'Arabic Mark'),
  entry(0x064C, 'ARABIC DAMMATAN', 'تنوين ضم', 'ar', 'Arabic Mark'),
  entry(0x064D, 'ARABIC KASRATAN', 'تنوين كسر', 'ar', 'Arabic Mark'),
  // Arabic punctuation & digits
  entry(0x060C, 'ARABIC COMMA', 'فاصلة عربية', 'ar', 'Arabic Punctuation'),
  entry(0x061B, 'ARABIC SEMICOLON', 'فاصلة منقوطة عربية', 'ar', 'Arabic Punctuation'),
  entry(0x061F, 'ARABIC QUESTION MARK', 'علامة استفهام عربية', 'ar', 'Arabic Punctuation'),
  entry(0x066A, 'ARABIC PERCENT SIGN', 'نسبة مئوية عربية', 'ar', 'Arabic Number'),
  entry(0x066B, 'ARABIC DECIMAL SEPARATOR', 'فاصل عشري عربي', 'ar', 'Arabic Number'),
  entry(0x066C, 'ARABIC THOUSANDS SEPARATOR', 'فاصل آلاف عربي', 'ar', 'Arabic Number'),
  entry(0x0660, 'ARABIC-INDIC DIGIT ZERO', 'صفر عربي', 'ar', 'Arabic Number'),
  entry(0x0661, 'ARABIC-INDIC DIGIT ONE', 'واحد عربي', 'ar', 'Arabic Number'),
  entry(0x0662, 'ARABIC-INDIC DIGIT TWO', 'اثنان عربي', 'ar', 'Arabic Number'),
  entry(0x0665, 'ARABIC-INDIC DIGIT FIVE', 'خمسة عربي', 'ar', 'Arabic Number'),
  // Latin & General Punctuation
  entry(0x002C, 'COMMA', 'فاصلة لاتينية', 'en', 'Punctuation'),
  entry(0x003B, 'SEMICOLON', 'فاصلة منقوطة', 'en', 'Punctuation'),
  entry(0x003F, 'QUESTION MARK', 'علامة استفهام', 'en', 'Punctuation'),
  entry(0x0028, 'LEFT PARENTHESIS', 'قوس مفتوح', 'common', 'Punctuation'),
  entry(0x0029, 'RIGHT PARENTHESIS', 'قوس مغلق', 'common', 'Punctuation'),
  entry(0x002D, 'HYPHEN-MINUS', 'واصلة', 'common', 'Punctuation'),
  entry(0x2013, 'EN DASH', 'شرطة مدى', 'common', 'General Punctuation'),
  entry(0x2014, 'EM DASH', 'شرطة فصل', 'common', 'General Punctuation'),
  entry(0x2212, 'MINUS SIGN', 'علامة طرح', 'common', 'Math Symbol'),
  entry(0x00D7, 'MULTIPLICATION SIGN', 'علامة ضرب', 'common', 'Math Symbol'),
  entry(0x2032, 'PRIME', 'علامة دقيقة / قدم', 'common', 'General Punctuation'),
  entry(0x2033, 'DOUBLE PRIME', 'علامة ثانية / بوصة', 'common', 'General Punctuation'),
  entry(0x201C, 'LEFT DOUBLE QUOTATION MARK', 'تنصيص مزدوج يسار', 'en', 'General Punctuation'),
  entry(0x201D, 'RIGHT DOUBLE QUOTATION MARK', 'تنصيص مزدوج يمين', 'en', 'General Punctuation'),
  entry(0x00AB, 'LEFT-POINTING DOUBLE ANGLE QUOTATION MARK', 'تنصيص مزدوج مفتوح', 'common', 'Punctuation'),
  entry(0x00BB, 'RIGHT-POINTING DOUBLE ANGLE QUOTATION MARK', 'تنصيص مزدوج مغلق', 'common', 'Punctuation'),
  // Symbols & Fractions
  entry(0x00A9, 'COPYRIGHT SIGN', 'حقوق النشر', 'common', 'Symbol'),
  entry(0x00AE, 'REGISTERED SIGN', 'علامة مسجّلة', 'common', 'Symbol'),
  entry(0x2122, 'TRADE MARK SIGN', 'علامة تجارية', 'common', 'Symbol'),
  entry(0x0026, 'AMPERSAND', 'علامة &', 'en', 'Symbol'),
  entry(0x0040, 'COMMERCIAL AT', 'علامة @', 'common', 'Symbol'),
  entry(0x0023, 'NUMBER SIGN', 'علامة #', 'common', 'Symbol'),
  entry(0x00B1, 'PLUS-MINUS SIGN', 'زائد أو ناقص', 'common', 'Math Symbol'),
  entry(0x00B0, 'DEGREE SIGN', 'علامة درجة', 'common', 'Symbol'),
  entry(0x2192, 'RIGHTWARDS ARROW', 'سهم إلى اليمين', 'common', 'Arrow'),
  entry(0x2190, 'LEFTWARDS ARROW', 'سهم إلى اليسار', 'common', 'Arrow'),
  entry(0x2197, 'NORTH EAST ARROW', 'سهم قطري أعلى اليمين', 'common', 'Arrow'),
  entry(0x0025, 'PERCENT SIGN', 'نسبة مئوية', 'common', 'Number'),
  entry(0x00BD, 'VULGAR FRACTION ONE HALF', 'كسر نصف', 'common', 'Number'),
  entry(0x00BE, 'VULGAR FRACTION THREE QUARTERS', 'كسر ثلاثة أرباع', 'common', 'Number'),
  entry(0x00BC, 'VULGAR FRACTION ONE QUARTER', 'كسر ربع', 'common', 'Number'),
];

export function searchUnicode(rawQuery: string): UnicodeEntry[] {
  const q = rawQuery.trim();
  if (!q) return UNICODE_INDEX.slice(0, 12);

  // Match U+XXXX or pure hex (4-6 hex digits)
  const hexMatch = q.match(/^(?:U\+)?([0-9A-Fa-f]{4,6})$/);
  if (hexMatch) {
    const targetCp = parseInt(hexMatch[1], 16);
    const exact = UNICODE_INDEX.filter((u) => u.cp === targetCp);
    if (exact.length > 0) return exact;
    if (targetCp >= 0 && targetCp <= 0x10ffff) {
      const isAr = targetCp >= 0x0600 && targetCp <= 0x06ff;
      return [
        entry(
          targetCp,
          `UNICODE U+${targetCp.toString(16).toUpperCase().padStart(4, '0')}`,
          `رمز يونيكود U+${targetCp.toString(16).toUpperCase().padStart(4, '0')}`,
          isAr ? 'ar' : 'en',
          'Code Point',
        ),
      ];
    }
  }

  const lower = q.toLowerCase();
  const matches = UNICODE_INDEX.filter(
    (u) =>
      u.char === q ||
      u.hex.toLowerCase().includes(lower.replace(/^u\+/, '')) ||
      u.name.toLowerCase().includes(lower) ||
      u.nameAr.includes(q) ||
      u.category.toLowerCase().includes(lower),
  );

  if (matches.length > 0) return matches;

  // Fallback for any single typed character not in curated index
  const chars = [...q];
  if (chars.length === 1) {
    const cp = chars[0].codePointAt(0)!;
    const hex = cp.toString(16).toUpperCase().padStart(4, '0');
    const isAr = cp >= 0x0600 && cp <= 0x06ff;
    return [
      entry(cp, `CHARACTER U+${hex}`, `حرف U+${hex}`, isAr ? 'ar' : 'en', 'Character'),
    ];
  }

  return [];
}

export function codePointsOf(text: string): { cp: number; hex: string; char: string; utf16Index: number }[] {
  const out: { cp: number; hex: string; char: string; utf16Index: number }[] = [];
  let idx = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0) ?? 0;
    out.push({
      cp,
      hex: cp.toString(16).toUpperCase().padStart(4, '0'),
      char: ch,
      utf16Index: idx,
    });
    idx += ch.length;
  }
  return out;
}
