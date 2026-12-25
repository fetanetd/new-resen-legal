import rawGlossaryData from '../data/legalGlossary.json';

export interface LegalGlossaryEntry {
  tr: string;
  en: string;
}

export type TranslationDirection = 'tr-to-en' | 'en-to-tr';

const glossaryData: LegalGlossaryEntry[] = rawGlossaryData as LegalGlossaryEntry[];

const PRIORITY_CUSTOM_COUNT = 5;
const MAX_MATCHED_TERMS = 80;

interface NormalizedGlossaryItem {
  entry: LegalGlossaryEntry;
  index: number;
  isPriority: boolean;
  trNorm: string;
  enNorm: string;
}

function stripHtmlAndNormalizeText(input: string): string {
  if (!input) return '';
  const withoutTags = input
    .replace(/<(script|style|noscript|iframe)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");

  return withoutTags.replace(/\s+/g, ' ').trim();
}

function normalizeForTurkishMatch(text: string): string {
  return text.toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim();
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const NORMALIZED_GLOSSARY: NormalizedGlossaryItem[] = glossaryData
  .map((entry, index) => {
    const tr = (entry?.tr || '').trim();
    const en = (entry?.en || '').trim();
    return {
      entry: { tr, en },
      index,
      isPriority: index < PRIORITY_CUSTOM_COUNT,
      trNorm: normalizeForTurkishMatch(tr),
      enNorm: normalizeForTurkishMatch(en),
    };
  })
  .filter((item) => item.trNorm.length > 0 && item.enNorm.length > 0);

function hasWholeTermMatch(normalizedText: string, normalizedTerm: string): boolean {
  if (!normalizedTerm || !normalizedText.includes(normalizedTerm)) {
    return false;
  }

  // Use Unicode letter/digit lookarounds so Turkish letters (ç, ğ, ı, İ, ö, ş, ü, etc.)
  // are treated as word characters and short terms never falsely match inside unrelated words.
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])${escapeRegExp(normalizedTerm)}(?![\\p{L}\\p{N}])`,
    'u'
  );
  return pattern.test(normalizedText);
}

/**
 * Scans source text (plain text, Markdown, or HTML) and returns matching legal glossary
 * entries for the requested translation direction.
 *
 * - Strips HTML tags before scanning.
 * - Uses Turkish-locale case-insensitive matching with Unicode word-boundary awareness.
 * - Always prioritizes the first 5 Resen Legal custom entries if matched.
 * - Sorts remaining matches by source term length descending (multi-word phrases first).
 * - Deduplicates by normalized source term and caps at 80 entries.
 */
export function findMatchingGlossaryTerms(
  text: string,
  direction: TranslationDirection
): LegalGlossaryEntry[] {
  const plainText = stripHtmlAndNormalizeText(text);
  if (!plainText) return [];

  const normalizedText = normalizeForTurkishMatch(plainText);

  const priorityMatches: NormalizedGlossaryItem[] = [];
  const standardMatches: NormalizedGlossaryItem[] = [];

  for (const item of NORMALIZED_GLOSSARY) {
    const sourceNorm = direction === 'tr-to-en' ? item.trNorm : item.enNorm;
    if (hasWholeTermMatch(normalizedText, sourceNorm)) {
      if (item.isPriority) {
        priorityMatches.push(item);
      } else {
        standardMatches.push(item);
      }
    }
  }

  // Keep custom Resen Legal priority entries in their original top-5 order
  priorityMatches.sort((a, b) => a.index - b.index);

  // Sort remaining matches by source term length descending (longer multi-word phrases first)
  standardMatches.sort((a, b) => {
    const aLen = (direction === 'tr-to-en' ? a.trNorm : a.enNorm).length;
    const bLen = (direction === 'tr-to-en' ? b.trNorm : b.enNorm).length;
    if (bLen !== aLen) return bLen - aLen;
    return a.index - b.index;
  });

  const seenSourceTerms = new Set<string>();
  const results: LegalGlossaryEntry[] = [];

  for (const item of [...priorityMatches, ...standardMatches]) {
    const sourceNorm = direction === 'tr-to-en' ? item.trNorm : item.enNorm;
    if (seenSourceTerms.has(sourceNorm)) continue;
    seenSourceTerms.add(sourceNorm);
    results.push(item.entry);
    if (results.length >= MAX_MATCHED_TERMS) break;
  }

  return results;
}

export interface LegalTranslationPromptParams {
  title: string;
  bodyText: string;
  direction: TranslationDirection;
  matchedTerms: LegalGlossaryEntry[];
}

/**
 * Generates a self-contained, zero-API legal translation prompt tailored to
 * Resen Legal & Consultancy's Istanbul & London boutique law firm editorial standard.
 */
export function buildLegalTranslationPrompt(params: LegalTranslationPromptParams): string {
  const { title, bodyText, direction, matchedTerms } = params;
  const cleanTitle = stripHtmlAndNormalizeText(title);
  const cleanBody = (bodyText || '').replace(/\r\n/g, '\n').trim();

  const isTrToEn = direction === 'tr-to-en';

  const roleSection = isTrToEn
    ? [
        'ROL VE TON:',
        'Sen İstanbul ve Londra merkezli butik hukuk bürosu "Resen Legal & Consultancy" bünyesinde çalışan kıdemli hukuk danışmanısın.',
        'Aşağıdaki Türkçe hukuk makalesini resmi, otoriter, akıcı ve uluslararası standartlara uygun İngiliz/uluslararası hukuk İngilizcesine (British/international legal English) çevir.',
        'Anlamı daraltmadan, hukuki kavramları sulandırmadan ve Türk hukuku mevzuat atıflarını uluslararası okurun anlayacağı doğrulukta aktar.',
      ].join('\n')
    : [
        'ROL VE TON:',
        'Sen İstanbul ve Londra merkezli butik hukuk bürosu "Resen Legal & Consultancy" bünyesinde çalışan kıdemli hukuk danışmanısın.',
        'Aşağıdaki İngilizce hukuk makalesini resmi, otoriter, akıcı ve yerleşik hukuk Türkçesine çevir.',
        'Türk hukuku terminolojisine, mevzuat diline ve akademik/uygulama kesinliğine sadık kal; birebir kelime çevirisinden kaçınarak doğal ve güçlü bir hukuk üslubu kur.',
      ].join('\n');

  const terminologySection =
    matchedTerms.length > 0
      ? [
          '',
          'Bu resmi hukuki terim karşılıklarını birebir kullan:',
          ...matchedTerms.map((term) =>
            isTrToEn ? `- ${term.tr} => ${term.en}` : `- ${term.en} => ${term.tr}`
          ),
        ].join('\n')
      : '';

  const formattingSection = isTrToEn
    ? [
        '',
        'BİÇİM VE ÇIKTI KURALLARI:',
        '- Çıktıyı doğrudan Resen Legal Makale Stüdyosu EN sekmesine yapıştırılacak şekilde temiz Markdown / düz metin olarak ver (giriş açıklaması, sohbet metni veya kod bloğu ``` ekleme).',
        '- İlk satıra yalnızca çevrilmiş makale başlığını yaz (örn. `# Title`), ardından bir boş satır bırakarak gövdeye geç.',
        '- Bölüm başlıklarında `##` ve `###` hiyerarşisini, madde listelerini (`-`), numaralı listeleri (`1.`), Markdown tablolarını (`| ... |`) ve çağrı kutusu öneklerini (`Critical Warning:`, `Practical Advice:`) koru.',
        '- Makalenin sonuna mutlaka `## Disclaimer` başlığı altında kısa ve profesyonel bir İngilizce yasal uyarı bölümü ekle (kaynak metinde varsa onu çevir).',
      ].join('\n')
    : [
        '',
        'BİÇİM VE ÇIKTI KURALLARI:',
        '- Çıktıyı doğrudan Resen Legal Makale Stüdyosu TR sekmesine yapıştırılacak şekilde temiz Markdown / düz metin olarak ver (giriş açıklaması, sohbet metni veya kod bloğu ``` ekleme).',
        '- İlk satıra yalnızca çevrilmiş makale başlığını yaz (örn. `# Başlık`), ardından bir boş satır bırakarak gövdeye geç.',
        '- Bölüm başlıklarında `##` ve `###` hiyerarşisini, madde listelerini (`-`), numaralı listeleri (`1.`), Markdown tablolarını (`| ... |`) ve çağrı kutusu öneklerini (`Kritik Uyarı:`, `Pratik Tavsiye:`) koru.',
        '- Makalenin sonuna mutlaka `## Uyarı` başlığı altında kısa ve profesyonel bir Türkçe yasal uyarı bölümü ekle (kaynak metinde varsa onu çevir).',
      ].join('\n');

  const sourceSection = [
    '',
    '---',
    isTrToEn ? 'KAYNAK METİN (TR):' : 'KAYNAK METİN (EN):',
    '---',
    cleanTitle ? `BAŞLIK:\n${cleanTitle}\n` : '',
    `METİN:\n${cleanBody}`,
    '---',
  ]
    .filter((line) => line !== '')
    .join('\n');

  return [roleSection, terminologySection, formattingSection, sourceSection]
    .filter(Boolean)
    .join('\n');
}

export interface TerminologySuggestion {
  found: string;
  preferred: string;
  reason: string;
}

export interface TerminologyAuditResult {
  matchedTerms: LegalGlossaryEntry[];
  suggestions: TerminologySuggestion[];
}

interface TerminologyAuditRule {
  termNorm: string;
  fallbackLabel: string;
  preferred: string;
  reason: string;
  /** Optional term that, if already present in the text, suppresses this suggestion */
  suppressIfPresentNorm?: string;
}

const EN_AUDIT_RULES: TerminologyAuditRule[] = [
  // Untranslated Turkish Resen Legal terms inside an English article
  {
    termNorm: 'tahdit kodu',
    fallbackLabel: 'tahdit kodu',
    preferred: 'Restriction Code',
    reason: 'İngilizce makalede Türkçe terim çevrilmeden bırakılmış; Resen Legal resmi karşılığını kullanın.',
  },
  {
    termNorm: 'izale-i şuyu',
    fallbackLabel: 'izale-i şuyu',
    preferred: 'Dissolution of Joint Ownership (Partition Lawsuit)',
    reason: 'İngilizce makalede Türkçe terim çevrilmeden bırakılmış; Resen Legal resmi karşılığını kullanın.',
  },
  {
    termNorm: 'izale-i suyu',
    fallbackLabel: 'izale-i suyu',
    preferred: 'Dissolution of Joint Ownership (Partition Lawsuit)',
    reason: 'İngilizce makalede Türkçe terim çevrilmeden bırakılmış; Resen Legal resmi karşılığını kullanın.',
  },
  {
    termNorm: 'tapu incelemesi',
    fallbackLabel: 'tapu incelemesi',
    preferred: 'Title Deed Due Diligence',
    reason: 'İngilizce makalede Türkçe terim çevrilmeden bırakılmış; Resen Legal resmi karşılığını kullanın.',
  },
  {
    termNorm: 'mavi kart',
    fallbackLabel: 'mavi kart',
    preferred: 'Blue Card (Law No. 5901)',
    reason: 'İngilizce makalede Türkçe terim çevrilmeden bırakılmış; Resen Legal resmi karşılığını kullanın.',
  },

  // Informal English equivalents inside an English article
  {
    termNorm: 'entry ban code',
    fallbackLabel: 'entry ban code',
    preferred: 'Restriction Code',
    reason: 'Gayriresmi İngilizce ifade yerine Resen Legal standart hukuk terminolojisini kullanın.',
  },
  {
    termNorm: 'title deed check',
    fallbackLabel: 'title deed check',
    preferred: 'Title Deed Due Diligence',
    reason: 'Gayriresmi İngilizce ifade yerine Resen Legal standart hukuk terminolojisini kullanın.',
  },
  {
    termNorm: 'title deed review',
    fallbackLabel: 'title deed review',
    preferred: 'Title Deed Due Diligence',
    reason: 'Gayriresmi İngilizce ifade yerine Resen Legal standart hukuk terminolojisini kullanın.',
  },
  {
    termNorm: 'deed inspection',
    fallbackLabel: 'deed inspection',
    preferred: 'Title Deed Due Diligence',
    reason: 'Gayriresmi İngilizce ifade yerine Resen Legal standart hukuk terminolojisini kullanın.',
  },
  {
    termNorm: 'partition case',
    fallbackLabel: 'partition case',
    preferred: 'Dissolution of Joint Ownership (Partition Lawsuit)',
    reason: 'Gayriresmi İngilizce ifade yerine Resen Legal standart hukuk terminolojisini kullanın.',
  },
  {
    termNorm: 'dissolution of partnership',
    fallbackLabel: 'dissolution of partnership',
    preferred: 'Dissolution of Joint Ownership (Partition Lawsuit)',
    reason: 'Gayriresmi İngilizce ifade yerine Resen Legal standart hukuk terminolojisini kullanın.',
  },
  {
    termNorm: 'turkish data protection law',
    fallbackLabel: 'Turkish Data Protection Law',
    preferred: 'Turkish Personal Data Protection Law (KVKK)',
    reason: 'Resmi mevzuat adıyla birlikte "(KVKK)" kısaltmasının kullanılması önerilir.',
    suppressIfPresentNorm: 'kvkk',
  },
];

const TR_AUDIT_RULES: TerminologyAuditRule[] = [
  {
    termNorm: 'restriction code',
    fallbackLabel: 'Restriction Code',
    preferred: 'Tahdit Kodu',
    reason: 'Türkçe makalede İngilizce terim çevrilmeden bırakılmış; resmi Türkçe karşılığını kullanın.',
  },
  {
    termNorm: 'title deed due diligence',
    fallbackLabel: 'Title Deed Due Diligence',
    preferred: 'Tapu İncelemesi',
    reason: 'Türkçe makalede İngilizce terim çevrilmeden bırakılmış; resmi Türkçe karşılığını kullanın.',
  },
  {
    termNorm: 'dissolution of joint ownership',
    fallbackLabel: 'Dissolution of Joint Ownership',
    preferred: 'İzale-i Şuyu',
    reason: 'Türkçe makalede İngilizce terim çevrilmeden bırakılmış; resmi Türkçe karşılığını kullanın.',
  },
  {
    termNorm: 'blue card',
    fallbackLabel: 'Blue Card',
    preferred: 'Mavi Kart',
    reason: 'Türkçe makalede İngilizce terim çevrilmeden bırakılmış; resmi Türkçe karşılığını kullanın.',
  },
  {
    termNorm: 'turkish personal data protection law',
    fallbackLabel: 'Turkish Personal Data Protection Law',
    preferred: 'KVKK',
    reason: 'Türkçe makalede İngilizce mevzuat adı yerine resmi "KVKK" karşılığını kullanın.',
  },
];

function extractSurfacePhrase(
  plainText: string,
  normalizedTerm: string,
  fallbackLabel: string
): string {
  const escaped = escapeRegExp(normalizedTerm)
    .replace(/i/g, '[iİ]')
    .replace(/ı/g, '[ıI]');
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu');
  const match = plainText.match(pattern);
  return match ? match[0] : fallbackLabel;
}

/**
 * Performs a 100% client-side, zero-API legal terminology audit on TR or EN article text
 * against the official Resen Legal glossary and custom firm terminology standards.
 */
export function auditArticleTerminology(
  text: string,
  lang: 'tr' | 'en'
): TerminologyAuditResult {
  const plainText = stripHtmlAndNormalizeText(text);
  if (!plainText) {
    return { matchedTerms: [], suggestions: [] };
  }

  const matchedTerms = findMatchingGlossaryTerms(
    plainText,
    lang === 'tr' ? 'tr-to-en' : 'en-to-tr'
  );

  const normalizedText = normalizeForTurkishMatch(plainText);
  const rules = lang === 'en' ? EN_AUDIT_RULES : TR_AUDIT_RULES;
  const suggestions: TerminologySuggestion[] = [];
  const seenKeys = new Set<string>();

  for (const rule of rules) {
    if (!hasWholeTermMatch(normalizedText, rule.termNorm)) {
      continue;
    }
    if (
      rule.suppressIfPresentNorm &&
      hasWholeTermMatch(normalizedText, rule.suppressIfPresentNorm)
    ) {
      continue;
    }

    const dedupeKey = `${rule.termNorm}=>${rule.preferred}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    const found = extractSurfacePhrase(plainText, rule.termNorm, rule.fallbackLabel);
    suggestions.push({
      found,
      preferred: rule.preferred,
      reason: rule.reason,
    });
  }

  return { matchedTerms, suggestions };
}

