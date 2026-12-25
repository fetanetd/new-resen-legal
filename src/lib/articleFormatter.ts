import { generateSlug } from './utils';

export const DEFAULT_BLOG_COVER =
  'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=800&auto=format&fit=crop';

export interface FormattedArticleStats {
  h2Count: number;
  h3Count: number;
  listCount: number;
  tableCount: number;
  boxCount: number;
  wordCount: number;
}

export interface FormattedResenArticle {
  title: string;
  slug: string;
  excerpt: string;
  metaTitle: string;
  seoMeta: string;
  seoKeywords: string;
  imageAlt: string;
  htmlContent: string;
  stats: FormattedArticleStats;
}

const CRITICAL_PREFIX_RE =
  /^(?:⚠️\s*)?(?:\*\*)?(Kr[iİ]t[iİ]k Uyar[ıI]|Öneml[iİ] Uyar[ıI]|Warning|Critical Warning)\s*:?\s*(?:\*\*)?:?\s*(.*)$/i;

const ADVISORY_PREFIX_RE =
  /^(?:💡\s*)?(?:\*\*)?(Prat[iİ]k Tavs[iİ]ye|Öneml[iİ] Not|Practical Advice|Practical Advisory|Important Note|[iİ]pucu|Not|Note)\s*:\s*(?:\*\*)?\s*(.*)$/i;

const KNOWN_SECTION_HEADINGS = new Set([
  'sonuç',
  'sonuç ve değerlendirme',
  'kaynaklar',
  'kaynakça',
  'uyarı',
  'yasal uyarı',
  'hukuki uyarı',
  'pratik kontrol listesi',
  'kontrol listesi',
  'sık yapılan hatalar',
  'sıkça sorulan sorular',
  'sık sorulan sorular',
  'özet',
  'giriş',
  'değerlendirme',
  'conclusion',
  'sources',
  'references',
  'disclaimer',
  'legal disclaimer',
  'practical checklist',
  'checklist',
  'common mistakes',
  'frequently asked questions',
  'faq',
  'summary',
  'overview',
  'key takeaways',
]);

const DISCLAIMER_HEADING_RE = /^(uyarı|yasal uyarı|hukuki uyarı|disclaimer|legal disclaimer)$/i;

const BULLET_LINE_RE = /^(?:[-*•✓✔▪▸])\s+(.+)$/;
const NUMBERED_LINE_RE = /^(\d{1,2})[.)]\s+(.+)$/;
const BLOCKQUOTE_LINE_RE = /^>\s?(.*)$/;
const TABLE_SEPARATOR_RE = /^\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?$/;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function decodeBasicEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, ' ')
    .replace(/&ndash;/gi, '–')
    .replace(/&mdash;/gi, '—')
    .replace(/&rsquo;/gi, '’')
    .replace(/&lsquo;/gi, '‘')
    .replace(/&rdquo;/gi, '”')
    .replace(/&ldquo;/gi, '“')
    .replace(/&#(\d+);/g, (_m, dec: string) => {
      const code = Number(dec);
      return Number.isFinite(code) && code >= 32 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) && code >= 32 && code <= 0x10ffff ? String.fromCodePoint(code) : '';
    })
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'");
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/__(.+?)__/g, '$1')
    .replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '$1')
    .replace(/`([^`]+?)`/g, '$1')
    .replace(/\[([^\]]+)\]\(\s*(?:[^()\s]+|\([^()\s]*\))+\s*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

const LINK_CLASS =
  'underline underline-offset-2 text-brand-navy hover:text-brand-gold transition-colors';

function sanitizeLinkHref(rawUrl: string): { href: string; isExternal: boolean } | null {
  const cleaned = decodeBasicEntities(rawUrl).trim();
  if (!cleaned) return null;
  if (/[\u0000-\u001f\u007f\s]/.test(cleaned)) return null;

  if (/^https?:\/\//i.test(cleaned)) {
    return { href: cleaned, isExternal: true };
  }

  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return { href: cleaned, isExternal: false };
  }

  return null;
}

function formatBasicInlineMarkdown(text: string): string {
  let safe = escapeHtml(text);
  // Bold (**text** or __text__)
  safe = safe.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
  safe = safe.replace(/__([^_]+?)__/g, '<strong>$1</strong>');
  // Italic (*text*)
  safe = safe.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>');
  return safe;
}

function formatInlineMarkdown(text: string): string {
  const linkPlaceholders: string[] = [];

  const withPlaceholders = text.replace(
    /\[([^\]]+)\]\(\s*((?:[^()\s]+|\([^()\s]*\))+)\s*\)/g,
    (_match, label: string, rawUrl: string) => {
      const validated = sanitizeLinkHref(rawUrl);
      const formattedLabel = formatBasicInlineMarkdown(label);

      if (!validated) {
        const idx = linkPlaceholders.length;
        linkPlaceholders.push(formattedLabel);
        return `\uE000RESENLINK${idx}\uE001`;
      }

      const escapedHref = escapeHtml(validated.href);
      const anchorHtml = validated.isExternal
        ? `<a href="${escapedHref}" target="_blank" rel="noopener noreferrer" class="${LINK_CLASS}">${formattedLabel}</a>`
        : `<a href="${escapedHref}" class="${LINK_CLASS}">${formattedLabel}</a>`;

      const idx = linkPlaceholders.length;
      linkPlaceholders.push(anchorHtml);
      return `\uE000RESENLINK${idx}\uE001`;
    }
  );

  let safe = formatBasicInlineMarkdown(withPlaceholders);

  if (linkPlaceholders.length > 0) {
    safe = safe.replace(/\uE000RESENLINK(\d+)\uE001/g, (_match, idxStr: string) => {
      const idx = Number(idxStr);
      return linkPlaceholders[idx] ?? '';
    });
  }

  return safe;
}

function normalizePastedInput(rawText: string): string {
  let text = (rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // Remove doctype declarations, HTML comments, and head/script/style/noscript/iframe blocks completely
  text = text
    .replace(/<!doctype\b[^>]*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(head|script|style|noscript|iframe)\b[^>]*>[\s\S]*?<\/\1>/gi, '');

  // If HTML was pasted from Word/Docs/web, preserve structural breaks, links, notes, and basic emphasis
  if (/<\/?[a-z][a-z0-9-]*(?:\s[^>]*)?>/i.test(text)) {
    text = text
      .replace(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n\n')
      .replace(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n\n')
      .replace(/<h[3-6]\b[^>]*>([\s\S]*?)<\/h[3-6]>/gi, '\n### $1\n\n')
      .replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**')
      .replace(/<(?:em|i)\b[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*')
      .replace(
        /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/gi,
        (_match, doubleQuotedHref: string | undefined, singleQuotedHref: string | undefined, innerHtml: string) => {
          const rawHref = doubleQuotedHref ?? singleQuotedHref ?? '';
          const anchorText = decodeBasicEntities(
            innerHtml.replace(/<\/?[a-z][a-z0-9-]*(?:\s[^>]*)?\/?>/gi, '')
          )
            .replace(/\s+/g, ' ')
            .trim();

          const validated = sanitizeLinkHref(rawHref);
          if (!validated) {
            return anchorText;
          }

          const label = (anchorText || validated.href).replace(/\[/g, '(').replace(/\]/g, ')');
          const mdUrl = validated.href.replace(/\(/g, '%28').replace(/\)/g, '%29');
          return `[${label}](${mdUrl})`;
        }
      )
      .replace(
        /<p\b[^>]*\bclass\s*=\s*(?:"[^"]*\b(?:note|callout|notice)\b[^"]*"|'[^']*\b(?:note|callout|notice)\b[^']*')[^>]*>([\s\S]*?)<\/p>/gi,
        (_match, inner: string) => {
          const cleaned = inner
            .replace(/<br\s*\/?>/gi, ' ')
            .replace(/<\/?[a-z][a-z0-9-]*(?:\s[^>]*)?\/?>/gi, '')
            .replace(/\s+/g, ' ')
            .trim();
          return cleaned ? `\n\n> ${cleaned}\n\n` : '\n\n';
        }
      )
      .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_match, inner: string) => {
        const cleaned = inner
          .replace(/<br\s*\/?>/gi, ' ')
          .replace(/<\/p>/gi, ' ')
          .replace(/<\/?[a-z][a-z0-9-]*(?:\s[^>]*)?\/?>/gi, '')
          .replace(/\s+/g, ' ')
          .trim();
        return cleaned ? `\n\n> ${cleaned}\n\n` : '\n\n';
      })
      .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|section|article|blockquote|tr|ul|ol)>/gi, '\n\n')
      .replace(/<\/?[a-z][a-z0-9-]*(?:\s[^>]*)?\/?>/gi, '');
    text = decodeBasicEntities(text);
  }

  return text
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function isPipeTableRow(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = trimmed.replace(/^\|/, '').replace(/\|$/, '').split('|');
  return cells.length >= 2;
}

function parseTableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

function isCalloutLine(line: string): boolean {
  const cleaned = line.trim();
  return CRITICAL_PREFIX_RE.test(cleaned) || ADVISORY_PREFIX_RE.test(cleaned);
}

function formatCalloutLabel(label: string, lang: 'tr' | 'en'): string {
  const cleaned = label.replace(/:+$/, '').trim();
  return cleaned.toLocaleUpperCase(lang === 'tr' ? 'tr-TR' : 'en-US');
}

function formatCalloutParagraph(line: string, lang: 'tr' | 'en'): { html: string; isBox: boolean } {
  const trimmed = line.trim();

  const critMatch = trimmed.match(CRITICAL_PREFIX_RE);
  if (critMatch) {
    const prefix = formatCalloutLabel(critMatch[1], lang);
    const rest = critMatch[2].trim();
    return {
      html: `<p><strong>${escapeHtml(prefix)}:</strong> ${formatInlineMarkdown(rest)}</p>`,
      isBox: true,
    };
  }

  const advMatch = trimmed.match(ADVISORY_PREFIX_RE);
  if (advMatch) {
    const prefix = formatCalloutLabel(advMatch[1], lang);
    const rest = advMatch[2].trim();
    return {
      html: `<p><strong>${escapeHtml(prefix)}:</strong> ${formatInlineMarkdown(rest)}</p>`,
      isBox: true,
    };
  }

  return {
    html: `<p>${formatInlineMarkdown(trimmed)}</p>`,
    isBox: false,
  };
}

function findNextNonEmptyIndex(lines: string[], startIndex: number): number {
  for (let i = startIndex; i < lines.length; i++) {
    if (lines[i].trim() !== '') return i;
  }
  return -1;
}

function isStandaloneSectionHeading(
  lines: string[],
  index: number,
  prevWasBlank: boolean
): 'h2' | 'h3' | null {
  const raw = lines[index].trim();
  if (!raw) return null;
  if (isCalloutLine(raw)) return null;
  if (BULLET_LINE_RE.test(raw) || BLOCKQUOTE_LINE_RE.test(raw) || isPipeTableRow(raw)) {
    return null;
  }
  if (/\[[^\]]+\]\(\s*(?:[^()\s]+|\([^()\s]*\))+\s*\)/.test(raw)) return null;

  const plain = stripInlineMarkdown(raw);
  if (!plain || plain.length >= 90) return null;
  if (/^https?:\/\//i.test(plain)) return null;

  const lower = plain.toLocaleLowerCase('tr-TR').replace(/[:.]+$/, '').trim();

  // 1. Known common headings (Sonuç, Kaynaklar, Uyarı, Practical Checklist, etc.)
  if (KNOWN_SECTION_HEADINGS.has(lower)) {
    return 'h2';
  }

  // 2. Question heading under 90 chars ending with '?'
  const nextLine = index + 1 < lines.length ? lines[index + 1].trim() : '';
  const nextNonEmptyIdx = findNextNonEmptyIndex(lines, index + 1);
  const nextIsBlank = nextLine === '';

  if (plain.endsWith('?') && (prevWasBlank || nextIsBlank) && nextNonEmptyIdx !== -1) {
    return 'h2';
  }

  // 3. Numbered step heading (e.g. "1. Başvuru Şartları") when NOT immediately followed by another numbered item
  const numberedMatch = plain.match(NUMBERED_LINE_RE);
  if (numberedMatch && prevWasBlank && plain.length <= 85 && !/[.!]$/.test(plain)) {
    if (nextNonEmptyIdx !== -1) {
      const nextNonEmpty = lines[nextNonEmptyIdx].trim();
      const nextIsNumbered = NUMBERED_LINE_RE.test(stripInlineMarkdown(nextNonEmpty));
      if (!nextIsNumbered && !BULLET_LINE_RE.test(nextNonEmpty)) {
        return 'h3';
      }
      if (!nextIsNumbered && nextIsBlank) {
        return 'h3';
      }
    }
  }

  // 4. Short standalone bolded heading line (**Başlık**)
  if (
    /^\*\*[^*]{3,85}\*\*$/.test(raw) &&
    prevWasBlank &&
    (nextIsBlank || nextNonEmptyIdx !== -1) &&
    !/[.;,]$/.test(plain)
  ) {
    return 'h2';
  }

  // 5. Short standalone plain-text heading surrounded by blank lines (no terminal sentence punctuation)
  if (
    prevWasBlank &&
    nextIsBlank &&
    nextNonEmptyIdx !== -1 &&
    plain.length >= 3 &&
    plain.length <= 75 &&
    !/[.,;!]$/.test(plain) &&
    !NUMBERED_LINE_RE.test(plain)
  ) {
    const wordCount = plain.split(/\s+/).length;
    if (wordCount <= 11) {
      return 'h2';
    }
  }

  return null;
}

interface ExtractedHeadMeta {
  description: string;
  keywords: string;
}

function extractHeadMetadata(rawText: string): ExtractedHeadMeta {
  const result: ExtractedHeadMeta = { description: '', keywords: '' };
  if (!rawText) return result;

  const headMatch = rawText.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
  if (!headMatch) return result;

  const headHtml = headMatch[1];
  const metaTagRe = /<meta\b[^>]*>/gi;
  let tagMatch: RegExpExecArray | null;

  while ((tagMatch = metaTagRe.exec(headHtml)) !== null) {
    const tag = tagMatch[0];
    const nameMatch = tag.match(/\bname\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const contentMatch = tag.match(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!nameMatch || !contentMatch) continue;

    const metaName = (nameMatch[1] ?? nameMatch[2] ?? '').trim().toLowerCase();
    const rawContent = contentMatch[1] ?? contentMatch[2] ?? '';
    const decoded = decodeBasicEntities(rawContent).replace(/\s+/g, ' ').trim();
    if (!decoded) continue;

    if (metaName === 'description' && !result.description) {
      result.description = decoded;
    } else if (metaName === 'keywords' && !result.keywords) {
      result.keywords = decoded;
    }
  }

  return result;
}

const TR_DANGLING_WORDS = new Set([
  've',
  'veya',
  'ya',
  'için',
  'ile',
  'gerekli',
  'hakkında',
  'üzerine',
  'göre',
  'nedir',
  'nasıl',
  'kimler',
  'hangi',
  'olan',
  'olarak',
  'ait',
  'dair',
  'karşı',
  'kadar',
  'ilgili',
  'kapsamında',
  'açısından',
  'yönelik',
  'bir',
  'bu',
  'de',
  'da',
]);

const EN_DANGLING_WORDS = new Set([
  'and',
  'or',
  'for',
  'with',
  'of',
  'in',
  'to',
  'the',
  'a',
  'an',
  'how',
  'what',
  'on',
  'at',
  'by',
  'from',
  'about',
  'into',
  'under',
  'over',
  'between',
  'through',
  'during',
  'without',
  'as',
  'is',
  'are',
  'be',
  'can',
  'your',
  'its',
]);

const GENERIC_SEO_SECTIONS = new Set([
  ...KNOWN_SECTION_HEADINGS,
  'resmi kaynaklar',
  'resmî kaynaklar',
  'yasal dayanak',
  'yasal dayanaklar',
  'mevzuat',
  'sonuç ve öneriler',
  'sss',
  'official sources',
  'legal basis',
  'statutory basis',
  'introduction',
  'conclusion and takeaways',
  'related articles',
  'ilgili yazılar',
]);

const QUESTION_HEADING_START_RE =
  /^(?:kimler|hangi|nasıl|nedir|ne\s+zaman|neden|niçin|nerede|kaç|who|what|how|when|where|why|which|can\s+i|do\s+i|is\s+it|are\s+there)\b/i;

const TR_QUESTION_ENDING_RE =
  /\b(?:nedir|nelerdir|kimlerdir|mıdır|midir|mudur|müdür|mı|mi|mu|mü)$/i;

const CATEGORY_TR_MAP: Record<string, string> = {
  'citizenship & immigration law': 'Yabancılar ve Vatandaşlık Hukuku',
  'immigration law': 'Yabancılar ve Göç Hukuku',
  immigration: 'Yabancılar ve Göç Hukuku',
  'real estate & property law': 'Gayrimenkul Hukuku',
  'commercial & corporate law': 'Ticaret ve Şirketler Hukuku',
  corporate: 'Ticaret ve Şirketler Hukuku',
  'family & inheritance law': 'Aile ve Miras Hukuku',
  'family & matrimonial law': 'Aile Hukuku',
  'inheritance & private client services': 'Miras Hukuku',
  'labor & employment law': 'İş Hukuku',
  'criminal law': 'Ceza Hukuku',
  'data protection & privacy': 'KVKK ve Veri Koruma',
  'data protection law (kvkk)': 'KVKK ve Veri Koruma',
  'dispute resolution & litigation': 'Dava ve Uyuşmazlık Çözümü',
  'global mobility & visa services': 'Uluslararası Oturum ve Vize',
  'human rights & administrative law': 'İdare ve İnsan Hakları Hukuku',
  'tax law': 'Vergi Hukuku',
  'private international law': 'Milletlerarası Özel Hukuk',
};

const CATEGORY_EN_MAP: Record<string, string> = {
  'yabancılar ve vatandaşlık hukuku': 'Citizenship & Immigration Law',
  'vatandaşlık ve yabancılar hukuku': 'Citizenship & Immigration Law',
  'göç hukuku': 'Immigration Law',
  'gayrimenkul hukuku': 'Real Estate & Property Law',
  'gayrimenkul ve taşınmaz hukuku': 'Real Estate & Property Law',
  'ticaret ve şirketler hukuku': 'Commercial & Corporate Law',
  'şirketler ve ticaret hukuku': 'Commercial & Corporate Law',
  'aile ve miras hukuku': 'Family & Inheritance Law',
  'aile hukuku': 'Family & Matrimonial Law',
  'aile hukuku (tanıma ve tenfiz)': 'Family & Matrimonial Law',
  'miras hukuku': 'Inheritance Law',
  'miras hukuku ve gurbetçi hakları': 'Inheritance & Private Client Services',
  'iş hukuku': 'Labor & Employment Law',
  'iş ve sosyal güvenlik hukuku': 'Labor & Employment Law',
  'ceza hukuku': 'Criminal Law',
  'kvkk ve veri koruma': 'Data Protection & Privacy',
  'kişisel verilerin korunması hukuku': 'Data Protection Law (KVKK)',
  'dava ve uyuşmazlık çözümü': 'Dispute Resolution & Litigation',
  'uluslararası oturum ve vize işlemleri': 'Global Mobility & Visa Services',
  'insan hakları ve idare hukuku': 'Human Rights & Administrative Law',
  'idare ve insan hakları hukuku': 'Human Rights & Administrative Law',
  'milletlerarası özel hukuk': 'Private International Law',
};

const ENGLISH_CATEGORY_HINT_RE =
  /\b(?:law|legal|services|litigation|privacy|resolution|mobility|corporate|commercial|immigration|citizenship|real\s+estate|property|family|inheritance|employment|labor|criminal|dispute|protection|matrimonial|administrative)\b/i;

const TR_NOTABLE_LEGAL_TERMS: Array<{ re: RegExp; label: string }> = [
  { re: /\be-?[iİıI]kamet\b/i, label: 'e-İkamet' },
  { re: /\byukk\b|6458\s+sayılı/i, label: 'YUKK' },
  { re: /\bmavi\s+kart\b/i, label: 'Mavi Kart' },
  { re: /\bkvkk\b|6698\s+sayılı/i, label: 'KVKK' },
  { re: /\buets\b/i, label: 'UETS' },
  { re: /\btahdit\s+kodu\b/i, label: 'Tahdit Kodu' },
  { re: /\bizale-?[iİıI]\s+[sş]uyu\b|ortaklığın\s+giderilmesi/i, label: 'İzale-i Şuyu' },
  { re: /\bapostil\b/i, label: 'Apostil' },
  { re: /\btanıma\s*(?:ve)?\s*tenfiz\b/i, label: 'Tanıma ve Tenfiz' },
  { re: /\b5901\s+sayılı\b/i, label: 'Türk Vatandaşlığı Kanunu' },
  { re: /\bgöç\s+[iİıI]daresi\b/i, label: 'Göç İdaresi' },
  { re: /\bveraset\s+[iİıI]lamı\b|mirasçılık\s+belgesi/i, label: 'Veraset İlamı' },
  { re: /\btapu\s+[iİıI]ptal\b/i, label: 'Tapu İptal ve Tescil' },
  { re: /\bçalışma\s+[iİıI]zni\b/i, label: 'Çalışma İzni' },
  { re: /\b[iİıI]kamet\s+[iİıI]zni\b/i, label: 'İkamet İzni' },
  { re: /\bsınır\s+dışı\b|\bdeport\b/i, label: 'Sınır Dışı Kararı' },
  { re: /\bvekaletname\b/i, label: 'Vekaletname' },
  { re: /\bmöhuk\b/i, label: 'MÖHUK' },
  { re: /\bsgk\b/i, label: 'SGK' },
];

const EN_NOTABLE_LEGAL_TERMS: Array<{ re: RegExp; label: string }> = [
  { re: /\be-?[iİıI]kamet\b/i, label: 'e-Ikamet' },
  { re: /\blfip\b|\byukk\b|law\s+no\.?\s*6458/i, label: 'Law No. 6458 (LFIP)' },
  { re: /\bblue\s+card\b|\bmavi\s+kart\b/i, label: 'Blue Card (Mavi Kart)' },
  { re: /\bkvkk\b|law\s+no\.?\s*6698/i, label: 'KVKK' },
  { re: /\buets\b/i, label: 'UETS' },
  { re: /\brestriction\s+code\b|\btahdit\s+kodu\b/i, label: 'Restriction Code' },
  { re: /\bpartition\s+lawsuit\b|\bizale-?[iİıI]\s+[sş]uyu\b/i, label: 'Partition Lawsuit' },
  { re: /\bapostille\b/i, label: 'Apostille' },
  { re: /\brecognition\s+and\s+enforcement\b/i, label: 'Recognition and Enforcement' },
  { re: /\blaw\s+no\.?\s*5901\b/i, label: 'Turkish Citizenship Law' },
  { re: /\bresidence\s+permit\b/i, label: 'Turkey Residence Permit' },
  { re: /\bwork\s+permit\b/i, label: 'Turkey Work Permit' },
  { re: /\bpower\s+of\s+attorney\b/i, label: 'Turkish Power of Attorney' },
  { re: /\btitle\s+deed\b|\btapu\b/i, label: 'Turkish Title Deed' },
  { re: /\bdeportation\b/i, label: 'Deportation Defense Turkey' },
  { re: /\binheritance\b/i, label: 'Turkish Inheritance Law' },
];

function stripDanglingTail(text: string, lang: 'tr' | 'en'): string {
  const danglingSet = lang === 'tr' ? TR_DANGLING_WORDS : EN_DANGLING_WORDS;
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  let current = text.replace(/[,;:\-–—|/]+$/, '').trim();

  while (current) {
    const words = current.split(/\s+/);
    if (words.length <= 2) break;
    const lastWordRaw = words[words.length - 1];
    const lastWordClean = lastWordRaw
      .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
      .toLocaleLowerCase(locale);
    if (!lastWordClean || danglingSet.has(lastWordClean)) {
      words.pop();
      current = words.join(' ').replace(/[,;:\-–—|/]+$/, '').trim();
    } else {
      break;
    }
  }

  return current;
}

function trimCleanlyToLimit(text: string, maxLen: number, addEllipsisIfTruncated = false): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;

  const targetLen = addEllipsisIfTruncated ? maxLen - 3 : maxLen;
  const slice = normalized.slice(0, targetLen + 1);
  const lastSpace = slice.lastIndexOf(' ');
  let cut = lastSpace > Math.floor(targetLen * 0.4) ? slice.slice(0, lastSpace) : slice.slice(0, targetLen);
  cut = cut.replace(/[,;:\-–—\s]+$/, '').trim();

  if (addEllipsisIfTruncated) {
    return `${cut}...`;
  }
  return cut;
}

function buildSmartMetaTitle(title: string, lang: 'tr' | 'en'): string {
  const normalized = title.replace(/\s+/g, ' ').trim();
  if (!normalized || normalized.length <= 60) return normalized;

  // 1. Try removing parentheticals like " (Aile)" first
  const withoutParens = normalized
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+([:,;])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  if (withoutParens && withoutParens.length <= 60) {
    return withoutParens;
  }

  const working = withoutParens || normalized;
  const cut = trimCleanlyToLimit(working, 60, false);
  const cleaned = stripDanglingTail(cut, lang);
  return cleaned || cut;
}

function buildCleanSlug(title: string, maxLen = 65): string {
  const rawSlug = generateSlug(title);
  if (!rawSlug || rawSlug.length <= maxLen) return rawSlug;

  const slice = rawSlug.slice(0, maxLen + 1);
  const lastHyphen = slice.lastIndexOf('-');
  let cut = lastHyphen >= Math.floor(maxLen * 0.4) ? slice.slice(0, lastHyphen) : rawSlug.slice(0, maxLen);

  const danglingSlugParts = new Set([
    've',
    'veya',
    'ile',
    'icin',
    'gerekli',
    'hakkinda',
    'uzerine',
    'gore',
    'nedir',
    'nasil',
    'and',
    'or',
    'for',
    'with',
    'of',
    'in',
    'to',
    'the',
    'a',
    'an',
  ]);

  const parts = cut.split('-').filter(Boolean);
  while (parts.length > 3 && danglingSlugParts.has(parts[parts.length - 1])) {
    parts.pop();
  }

  return parts.join('-').replace(/-+$/, '');
}

function isGenericSectionHeading(heading: string, lang: 'tr' | 'en'): boolean {
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const cleaned = stripInlineMarkdown(heading)
    .replace(/^\d+[.)]\s*/, '')
    .replace(/[:.?!]+$/, '')
    .replace(/î/gi, 'i')
    .trim()
    .toLocaleLowerCase(locale);
  return !cleaned || GENERIC_SEO_SECTIONS.has(cleaned);
}

function isQuestionHeading(heading: string, lang: 'tr' | 'en'): boolean {
  const cleaned = stripInlineMarkdown(heading)
    .replace(/^\d+[.)]\s*/, '')
    .trim();
  if (!cleaned) return false;
  if (cleaned.endsWith('?')) return true;
  if (QUESTION_HEADING_START_RE.test(cleaned)) return true;
  if (lang === 'tr' && TR_QUESTION_ENDING_RE.test(cleaned)) return true;
  return false;
}

function formatTopicCase(topic: string, lang: 'tr' | 'en'): string {
  const trimmed = topic.trim();
  if (!trimmed) return '';
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const properRe =
    /^(?:e-?[iİıI]kamet|Türkiye(?:'[a-zçğıöşü]+)?|Turkey|Turkish|Mavi|Blue|İngiltere(?:'[a-zçğıöşü]+)?|UK|Birleşik|Ankara|İstanbul|Türk|SGK|YUKK|KVKK|UETS|MÖHUK|LFIP|Apostil|Apostille)$/i;

  return trimmed
    .split(/\s+/)
    .map((word) => {
      if (/^[A-ZÇĞİÖŞÜ0-9-]{2,}$/.test(word) || properRe.test(word)) {
        return word;
      }
      return word.toLocaleLowerCase(locale);
    })
    .join(' ');
}

function extractSubstantiveTopics(
  h2Headings: string[],
  shortTitle: string,
  lang: 'tr' | 'en'
): string[] {
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const titleLower = shortTitle.toLocaleLowerCase(locale);
  const topics: string[] = [];
  const seen = new Set<string>();

  for (const heading of h2Headings) {
    if (topics.length >= 4) break;
    if (isGenericSectionHeading(heading, lang)) continue;

    let cleaned = stripInlineMarkdown(heading)
      .replace(/^\d+[.)]\s*/, '')
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/[?!.:]+$/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (lang === 'tr') {
      // Turn "Başvuru Şartları Nelerdir" -> "Başvuru Şartları"
      cleaned = cleaned
        .replace(/\s+(?:nedir|nelerdir|kimlerdir|nasıl yapılır|nasıl alınır|nasıl başvurulur)$/i, '')
        .trim();
      // Skip verb-question clauses like "Kimler ... Başvurabilir" that read awkwardly inside noun lists
      if (/^(?:kimler|hangi|nasıl|nedir|neden|ne zaman|nerede)\b/i.test(cleaned)) {
        continue;
      }
    } else {
      // Turn "What Are Required Documents" -> "Required Documents", skip verb-only clauses like "Who Is Eligible to Apply"
      if (/^(?:who|how|when|where|why)\b/i.test(cleaned)) {
        continue;
      }
      cleaned = cleaned
        .replace(/^what\s+(?:is|are)\s+(?:the\s+)?/i, '')
        .trim();
    }

    if (!cleaned || cleaned.length < 4) continue;
    if (isGenericSectionHeading(cleaned, lang)) continue;

    // Keep each topic whole and concise (prefer splitting on " ve " / " and " rather than cutting mid-phrase)
    if (cleaned.length > 36) {
      const splitConj = cleaned.split(lang === 'tr' ? /\s+ve\s+/i : /\s+and\s+/i)[0]?.trim();
      if (splitConj && splitConj.length >= 6 && splitConj.length <= 36) {
        cleaned = splitConj;
      } else {
        cleaned = stripDanglingTail(trimCleanlyToLimit(cleaned, 36, false), lang);
      }
    }
    if (!cleaned || cleaned.length < 4) continue;

    const lower = cleaned.toLocaleLowerCase(locale);
    if (seen.has(lower)) continue;
    if (lower === titleLower || (titleLower.includes(lower) && lower.length >= titleLower.length * 0.75)) {
      continue;
    }

    seen.add(lower);
    topics.push(formatTopicCase(cleaned, lang));
  }

  return topics;
}

function buildReaderExcerpt(bodyParagraphs: string[], fallbackTitle: string): string {
  let combined = '';
  for (const para of bodyParagraphs) {
    const clean = stripInlineMarkdown(para);
    if (!clean) continue;
    combined = combined ? `${combined} ${clean}` : clean;
    if (combined.length >= 240) break;
  }

  if (!combined) {
    combined = fallbackTitle;
  }

  if (combined.length <= 220) {
    return combined;
  }

  const windowText = combined.slice(0, 220);
  const lastSentenceEnd = Math.max(
    windowText.lastIndexOf('. '),
    windowText.lastIndexOf('? '),
    windowText.lastIndexOf('! ')
  );
  if (lastSentenceEnd >= 95) {
    return windowText.slice(0, lastSentenceEnd + 1).trim();
  }

  return trimCleanlyToLimit(combined, 220, true);
}

function extractShortCoreTitle(title: string, lang: 'tr' | 'en'): string {
  const withoutParens = title
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+([:,;])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  // If title has a subtitle delimiter (: | — –), take the core first segment if it is informative
  const coreSplit = withoutParens.split(/\s*(?::|\||—|–)\s*/)[0]?.trim() || withoutParens;
  const candidate = coreSplit.length >= 12 ? coreSplit : withoutParens;
  if (candidate.length <= 46) return candidate;
  return stripDanglingTail(trimCleanlyToLimit(candidate, 46, false), lang);
}

function buildSeoMetaDescription(
  headDescription: string,
  title: string,
  h2Headings: string[],
  bodyParagraphs: string[],
  lang: 'tr' | 'en'
): string {
  // 1. Honor explicit <meta name="description"> from pasted HTML <head>
  if (headDescription) {
    if (headDescription.length <= 155) return headDescription;
    const cut = trimCleanlyToLimit(headDescription, 155, false);
    const cleaned = stripDanglingTail(cut, lang);
    return cleaned || cut;
  }

  const shortTitle = extractShortCoreTitle(title, lang);
  const topics = extractSubstantiveTopics(h2Headings, shortTitle, lang);

  // Extract first clean sentence from body paragraphs
  let combinedBody = '';
  for (const para of bodyParagraphs) {
    const clean = stripInlineMarkdown(para);
    if (!clean) continue;
    combinedBody = combinedBody ? `${combinedBody} ${clean}` : clean;
    if (combinedBody.length >= 220) break;
  }
  const firstSentenceMatch = combinedBody.match(/^(.+?[.!?])(?:\s|$)/);
  const firstSentence = firstSentenceMatch ? firstSentenceMatch[1].trim() : '';

  const candidates: string[] = [];

  const formatTopicList = (items: string[]): string => {
    const cleanedItems = items.map((item, idx) => {
      // Avoid double "ve ... ve" or "and ... and" on the final joined item
      if (idx === items.length - 1 && items.length >= 2) {
        const conjRe = lang === 'tr' ? /\s+ve\s+/i : /\s+and\s+/i;
        if (conjRe.test(item)) {
          const firstPart = item.split(conjRe)[0]?.trim();
          if (firstPart && firstPart.length >= 6) return firstPart;
        }
      }
      return item;
    });
    if (cleanedItems.length === 1) return cleanedItems[0];
    if (cleanedItems.length === 2) {
      return lang === 'tr'
        ? `${cleanedItems[0]} ve ${cleanedItems[1]}`
        : `${cleanedItems[0]} and ${cleanedItems[1]}`;
    }
    const last = cleanedItems[cleanedItems.length - 1];
    const head = cleanedItems.slice(0, -1).join(', ');
    return lang === 'tr' ? `${head} ve ${last}` : `${head}, and ${last}`;
  };

  if (topics.length > 0 && shortTitle) {
    if (lang === 'tr') {
      if (topics.length >= 4) {
        const list4 = formatTopicList(topics.slice(0, 4));
        candidates.push(`${shortTitle}: ${list4} hakkında güncel hukuki rehber.`);
      }
      if (topics.length >= 3) {
        const list3 = formatTopicList(topics.slice(0, 3));
        candidates.push(
          `${shortTitle}: ${list3} hakkında güncel Türk hukuku rehberi ve uygulama esasları.`
        );
        candidates.push(`${shortTitle}: ${list3} hakkında güncel hukuki rehber ve başvuru esasları.`);
        candidates.push(`${shortTitle}: ${list3} hakkında güncel hukuki rehber.`);
        candidates.push(`${shortTitle}: ${list3} rehberi.`);
      }
      if (topics.length >= 2) {
        const list2 = formatTopicList(topics.slice(0, 2));
        candidates.push(
          `${shortTitle}: ${list2} hakkında güncel Türk hukuku rehberi ve başvuru esasları.`
        );
        candidates.push(`${shortTitle}: ${list2} hakkında güncel hukuki rehber.`);
      }
      if (topics.length === 1) {
        candidates.push(
          `${shortTitle}: ${topics[0]} ve hukuki süreçler hakkında güncel Türk hukuku rehberi ve uygulama esasları.`
        );
        candidates.push(`${shortTitle}: ${topics[0]} hakkında güncel hukuki rehber.`);
      }
    } else {
      const hasTurkey = /\bturkey\b|\bturkish\b/i.test(shortTitle);
      const regionSuffix = hasTurkey ? '' : ' under Turkish law';
      if (topics.length >= 4) {
        const list4 = formatTopicList(topics.slice(0, 4));
        candidates.push(`${shortTitle}: practical legal guide covering ${list4}.`);
      }
      if (topics.length >= 3) {
        const list3 = formatTopicList(topics.slice(0, 3));
        candidates.push(
          `${shortTitle}: practical legal guide covering ${list3}${regionSuffix}.`
        );
        candidates.push(`${shortTitle}: practical legal guide covering ${list3}.`);
        candidates.push(`${shortTitle}: legal guide to ${list3}.`);
      }
      if (topics.length >= 2) {
        const list2 = formatTopicList(topics.slice(0, 2));
        candidates.push(
          `${shortTitle}: practical legal guide covering ${list2}, procedure, and key requirements${regionSuffix}.`
        );
        candidates.push(
          `${shortTitle}: practical legal guide covering ${list2} and key requirements${regionSuffix}.`
        );
        candidates.push(
          `${shortTitle}: practical legal guide covering ${list2}${regionSuffix}.`
        );
        candidates.push(`${shortTitle}: practical legal guide covering ${list2}.`);
      }
      if (topics.length === 1) {
        candidates.push(
          `${shortTitle}: practical legal guide covering ${topics[0]} and key legal requirements${regionSuffix}.`
        );
        candidates.push(`${shortTitle}: practical legal guide covering ${topics[0]}.`);
      }
    }

    // Also try enriching a crisp first sentence with top topics if it fits the sweet spot
    if (firstSentence && firstSentence.length >= 45 && firstSentence.length <= 105 && topics.length >= 2) {
      const list2 = formatTopicList(topics.slice(0, 2));
      if (lang === 'tr') {
        candidates.push(`${firstSentence} ${list2} hakkında güncel rehber.`);
      } else {
        candidates.push(`${firstSentence} Covers ${list2}.`);
      }
    }

    // Pick best candidate strictly <= 155 chars, strongly preferring 135-155, then 120-155, then longest <= 155
    const valid = candidates.filter((c) => c.length <= 155);
    const inIdealRange = valid.find((c) => c.length >= 135 && c.length <= 155);
    if (inIdealRange) return inIdealRange;

    const inGoodRange = valid
      .filter((c) => c.length >= 120 && c.length <= 155)
      .sort((a, b) => b.length - a.length)[0];
    if (inGoodRange) return inGoodRange;

    if (valid.length > 0) {
      return valid.sort((a, b) => b.length - a.length)[0];
    }
  }

  // Fallback when no substantive H2 headings exist
  const fallbackSource = combinedBody || title;
  if (fallbackSource.length <= 155) {
    if (fallbackSource.length < 120 && shortTitle && fallbackSource !== title) {
      const suffix =
        lang === 'tr'
          ? ' Başvuru şartları, belgeler ve güncel uygulama esasları hakkında hukuki rehber.'
          : ' Practical legal overview covering requirements, procedure, and key rules in Turkey.';
      if ((fallbackSource + suffix).length <= 155) {
        return fallbackSource + suffix;
      }
    }
    return fallbackSource;
  }

  const windowText = fallbackSource.slice(0, 155);
  const lastSentenceEnd = Math.max(
    windowText.lastIndexOf('. '),
    windowText.lastIndexOf('? '),
    windowText.lastIndexOf('! ')
  );
  if (lastSentenceEnd >= 120) {
    return windowText.slice(0, lastSentenceEnd + 1).trim();
  }

  const cut = trimCleanlyToLimit(fallbackSource, 152, false);
  const cleaned = stripDanglingTail(cut, lang);
  return `${cleaned || cut}...`;
}

function localizeCategoryForKeywords(category: string, lang: 'tr' | 'en'): string {
  const trimmed = (category || '').trim();
  if (!trimmed) return '';
  const lower = trimmed.toLocaleLowerCase(lang === 'tr' ? 'tr-TR' : 'en-US');
  const enLower = trimmed.toLowerCase();

  if (lang === 'tr') {
    if (CATEGORY_TR_MAP[enLower]) return CATEGORY_TR_MAP[enLower];
    if (CATEGORY_TR_MAP[lower]) return CATEGORY_TR_MAP[lower];
    // Never leak unmapped English category names into TR keywords
    if (ENGLISH_CATEGORY_HINT_RE.test(trimmed)) return '';
    return trimmed;
  }

  if (CATEGORY_EN_MAP[lower]) return CATEGORY_EN_MAP[lower];
  return trimmed;
}

function normalizeKeywordPhrase(raw: string, lang: 'tr' | 'en', isCanonicalTerm = false): string {
  if (isCanonicalTerm) {
    return raw.replace(/\s+/g, ' ').trim();
  }

  let cleaned = stripInlineMarkdown(raw)
    .replace(/^\d+[.)]\s*/, '')
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/[?!.:;"“”‘’]/g, '')
    .replace(/(^|\s)['’]+|['’]+(\s|$)/g, '$1$2')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || cleaned.length < 3) return '';

  // Trim to max 5 words and max 42 chars without cutting a word in half
  const words = cleaned.split(/\s+/);
  if (words.length > 5) {
    cleaned = words.slice(0, 5).join(' ');
  }
  if (cleaned.length > 42) {
    cleaned = trimCleanlyToLimit(cleaned, 42, false);
  }

  cleaned = stripDanglingTail(cleaned, lang);
  if (!cleaned || cleaned.length < 3) return '';

  const finalWords = cleaned.split(/\s+/);
  if (finalWords.length < 2) {
    // Allow recognized uppercase acronyms or hyphenated terms like e-İkamet
    if (!/^(?:[A-ZÇĞİÖŞÜ]{3,}|e-?[iİıI]kamet|Apostil|Apostille|MÖHUK|YUKK|KVKK|UETS)$/i.test(cleaned)) {
      return '';
    }
  }

  return cleaned;
}

function buildSeoKeywords(
  headKeywords: string,
  title: string,
  h2Headings: string[],
  h3Headings: string[],
  fullTextForTerms: string,
  category: string,
  lang: 'tr' | 'en'
): string {
  // 1. Honor explicit <meta name="keywords"> from pasted HTML <head>
  if (headKeywords) {
    return headKeywords
      .split(',')
      .map((k) => k.replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .join(', ');
  }

  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const keywords: string[] = [];
  const seen = new Set<string>();

  const pushKeyword = (raw: string, allowSingleWord = false) => {
    const finalKw = normalizeKeywordPhrase(raw, lang, allowSingleWord);
    if (!finalKw) return;

    const finalLower = finalKw.toLocaleLowerCase(locale);
    if (isGenericSectionHeading(finalKw, lang)) return;
    if (seen.has(finalLower)) return;

    seen.add(finalLower);
    keywords.push(finalKw);
  };

  // 1. Core topic phrases from the title (excluding question segments)
  const titleWithoutParens = title.replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  const titleParts = titleWithoutParens
    .split(/\s*(?:[:?|—–]|\s-\s)\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of titleParts) {
    if (isQuestionHeading(part, lang)) continue;
    pushKeyword(part, false);
    if (keywords.length >= 2) break;
  }
  if (keywords.length === 0 && !isQuestionHeading(titleWithoutParens, lang)) {
    pushKeyword(titleWithoutParens, false);
  }

  // 2. Localized category (never emit English category in TR posts)
  const localizedCategory = localizeCategoryForKeywords(category, lang);
  if (localizedCategory) {
    pushKeyword(localizedCategory, false);
  }

  // 3. Notable legal terms actually present in the article text
  const notableTerms = lang === 'tr' ? TR_NOTABLE_LEGAL_TERMS : EN_NOTABLE_LEGAL_TERMS;
  let notableAdded = 0;
  for (const entry of notableTerms) {
    if (keywords.length >= 6 || notableAdded >= 3) break;
    if (entry.re.test(fullTextForTerms)) {
      const before = keywords.length;
      pushKeyword(entry.label, true);
      if (keywords.length > before) notableAdded++;
    }
  }

  // 4. Informative non-question, non-generic H2 & H3 headings
  for (const heading of [...h2Headings, ...h3Headings]) {
    if (keywords.length >= 7) break;
    if (isGenericSectionHeading(heading, lang)) continue;
    if (isQuestionHeading(heading, lang)) continue;
    pushKeyword(heading, false);
  }

  // 5. Fallback brand/practice terms to ensure 6–8 total keywords
  const defaults =
    lang === 'tr'
      ? ['Resen Hukuk', 'Türk hukuku', 'hukuki danışmanlık', 'mevzuat rehberi', 'avukatlık hizmeti']
      : ['Resen Legal', 'Turkish law', 'legal consultancy', 'legal guide', 'Turkey lawyers'];

  for (const d of defaults) {
    if (keywords.length >= 6) break;
    pushKeyword(d, false);
  }

  return keywords.slice(0, 8).join(', ');
}

export function formatPlainTextToResenArticle(
  rawText: string,
  lang: 'tr' | 'en',
  category: string,
  includeDefaultDisclaimer: boolean
): FormattedResenArticle {
  const headMeta = extractHeadMetadata(rawText);
  const normalized = normalizePastedInput(rawText);
  const allLines = normalized ? normalized.split('\n') : [];

  // Extract first non-empty line as article title
  let title = '';
  let bodyStartIdx = 0;
  for (let i = 0; i < allLines.length; i++) {
    const trimmed = allLines[i].trim();
    if (trimmed) {
      title = stripInlineMarkdown(trimmed.replace(/^#{1,6}\s+/, '')).trim();
      bodyStartIdx = i + 1;
      break;
    }
  }

  // Skip blank lines immediately after title
  while (bodyStartIdx < allLines.length && allLines[bodyStartIdx].trim() === '') {
    bodyStartIdx++;
  }

  const lines = allLines.slice(bodyStartIdx);
  const htmlBlocks: string[] = [];
  const h2Headings: string[] = [];
  const h3Headings: string[] = [];
  const bodyParagraphsForSummary: string[] = [];

  let h2Count = 0;
  let h3Count = 0;
  let listCount = 0;
  let tableCount = 0;
  let boxCount = 0;

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    const prevWasBlank = i === 0 || lines[i - 1].trim() === '';

    // 1. Markdown headings (# / ## / ###)
    const mdHeadingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (mdHeadingMatch) {
      const level = mdHeadingMatch[1].length;
      const headingRaw = mdHeadingMatch[2].trim();
      const headingPlain = stripInlineMarkdown(headingRaw);
      if (level <= 2) {
        htmlBlocks.push(`<h2>${formatInlineMarkdown(headingPlain)}</h2>`);
        h2Headings.push(headingPlain);
        h2Count++;
      } else {
        htmlBlocks.push(`<h3>${formatInlineMarkdown(headingPlain)}</h3>`);
        h3Headings.push(headingPlain);
        h3Count++;
      }
      i++;
      continue;
    }

    // 2. Markdown pipe table
    if (isPipeTableRow(trimmed)) {
      const tableLines: string[] = [];
      let j = i;
      while (j < lines.length && isPipeTableRow(lines[j])) {
        tableLines.push(lines[j].trim());
        j++;
      }
      if (tableLines.length >= 2) {
        const hasSeparator = TABLE_SEPARATOR_RE.test(tableLines[1]);
        const headerCells = parseTableCells(tableLines[0]);
        const bodyRows = (hasSeparator ? tableLines.slice(2) : tableLines.slice(1)).map(
          parseTableCells
        );

        const theadHtml = `<thead><tr>${headerCells
          .map((c) => `<th>${formatInlineMarkdown(c)}</th>`)
          .join('')}</tr></thead>`;
        const tbodyHtml = `<tbody>${bodyRows
          .map(
            (row) =>
              `<tr>${headerCells
                .map((_, colIdx) => `<td>${formatInlineMarkdown(row[colIdx] || '')}</td>`)
                .join('')}</tr>`
          )
          .join('')}</tbody>`;

        htmlBlocks.push(`<table>\n${theadHtml}\n${tbodyHtml}\n</table>`);
        tableCount++;
        i = j;
        continue;
      }
    }

    // 3. Blockquote (> ...)
    if (BLOCKQUOTE_LINE_RE.test(trimmed)) {
      const quoteLines: string[] = [];
      let j = i;
      while (j < lines.length && BLOCKQUOTE_LINE_RE.test(lines[j].trim())) {
        const m = lines[j].trim().match(BLOCKQUOTE_LINE_RE);
        if (m) quoteLines.push(m[1].trim());
        j++;
      }
      const quoteText = quoteLines.filter(Boolean).join(' ').trim();
      if (quoteText) {
        const calloutCheck = formatCalloutParagraph(quoteText, lang);
        if (calloutCheck.isBox) {
          boxCount++;
          htmlBlocks.push(`<blockquote>${calloutCheck.html}</blockquote>`);
        } else {
          htmlBlocks.push(`<blockquote><p>${formatInlineMarkdown(quoteText)}</p></blockquote>`);
        }
      }
      i = j;
      continue;
    }

    // 4. Unordered bullet list (-, *, •, ✓)
    if (BULLET_LINE_RE.test(trimmed)) {
      const items: string[] = [];
      let j = i;
      while (j < lines.length && BULLET_LINE_RE.test(lines[j].trim())) {
        const m = lines[j].trim().match(BULLET_LINE_RE);
        if (m) items.push(m[1].trim());
        j++;
      }
      if (items.length > 0) {
        htmlBlocks.push(
          `<ul>\n${items.map((item) => `  <li>${formatInlineMarkdown(item)}</li>`).join('\n')}\n</ul>`
        );
        listCount++;
      }
      i = j;
      continue;
    }

    // 5. Standalone short section heading (including numbered step headings followed by a paragraph)
    const standaloneHeadingLevel = isStandaloneSectionHeading(lines, i, prevWasBlank);
    if (standaloneHeadingLevel) {
      const headingPlain = stripInlineMarkdown(trimmed);
      if (standaloneHeadingLevel === 'h2') {
        htmlBlocks.push(`<h2>${formatInlineMarkdown(headingPlain)}</h2>`);
        h2Headings.push(headingPlain);
        h2Count++;
      } else {
        htmlBlocks.push(`<h3>${formatInlineMarkdown(headingPlain)}</h3>`);
        h3Headings.push(headingPlain);
        h3Count++;
      }
      i++;
      continue;
    }

    // 6. Ordered numbered list (1. ..., 2. ...)
    if (NUMBERED_LINE_RE.test(trimmed)) {
      const items: string[] = [];
      let j = i;
      while (j < lines.length && NUMBERED_LINE_RE.test(lines[j].trim())) {
        const m = lines[j].trim().match(NUMBERED_LINE_RE);
        if (m) items.push(m[2].trim());
        j++;
      }
      if (items.length > 0) {
        htmlBlocks.push(
          `<ol>\n${items.map((item) => `  <li>${formatInlineMarkdown(item)}</li>`).join('\n')}\n</ol>`
        );
        listCount++;
      }
      i = j;
      continue;
    }

    // 7. Callout box paragraph (Kritik Uyarı:, Pratik Tavsiye:, etc.)
    if (isCalloutLine(trimmed)) {
      const paraLines = [trimmed];
      let j = i + 1;
      while (
        j < lines.length &&
        lines[j].trim() !== '' &&
        !/^#{1,6}\s+/.test(lines[j].trim()) &&
        !BULLET_LINE_RE.test(lines[j].trim()) &&
        !NUMBERED_LINE_RE.test(lines[j].trim()) &&
        !BLOCKQUOTE_LINE_RE.test(lines[j].trim()) &&
        !isPipeTableRow(lines[j].trim()) &&
        !isCalloutLine(lines[j].trim())
      ) {
        paraLines.push(lines[j].trim());
        j++;
      }
      const joined = paraLines.join(' ');
      const { html, isBox } = formatCalloutParagraph(joined, lang);
      htmlBlocks.push(html);
      if (isBox) boxCount++;
      i = j;
      continue;
    }

    // 8. Standard paragraph (merge consecutive prose lines until blank line or block element)
    const paraLines = [trimmed];
    let j = i + 1;
    while (j < lines.length) {
      const nextTrimmed = lines[j].trim();
      if (!nextTrimmed) break;
      if (
        /^#{1,6}\s+/.test(nextTrimmed) ||
        BULLET_LINE_RE.test(nextTrimmed) ||
        NUMBERED_LINE_RE.test(nextTrimmed) ||
        BLOCKQUOTE_LINE_RE.test(nextTrimmed) ||
        isPipeTableRow(nextTrimmed) ||
        isCalloutLine(nextTrimmed) ||
        isStandaloneSectionHeading(lines, j, false) !== null
      ) {
        break;
      }
      paraLines.push(nextTrimmed);
      j++;
    }

    const joinedPara = paraLines.join(' ');
    htmlBlocks.push(`<p>${formatInlineMarkdown(joinedPara)}</p>`);
    bodyParagraphsForSummary.push(joinedPara);
    i = j;
  }

  // Append standard disclaimer if requested and not already present
  const hasDisclaimerHeading = h2Headings.some((h) =>
    DISCLAIMER_HEADING_RE.test(h.replace(/[:.]+$/, '').trim())
  );
  if (includeDefaultDisclaimer && title && !hasDisclaimerHeading) {
    if (lang === 'en') {
      htmlBlocks.push(
        '<h2>Disclaimer</h2>\n<p>This content is provided for general informational purposes only and does not constitute legal advice. You should seek tailored advice from a qualified lawyer regarding your specific circumstances.</p>'
      );
      h2Headings.push('Disclaimer');
    } else {
      htmlBlocks.push(
        '<h2>Uyarı</h2>\n<p>Bu içerik genel bilgilendirme amaçlı olup hukuki danışmanlık yerine geçmez. Somut olayınızın değerlendirilmesi için uzman bir avukattan destek almanız önerilir.</p>'
      );
      h2Headings.push('Uyarı');
    }
    h2Count++;
  }

  const htmlContent = htmlBlocks.join('\n\n');
  const plainForWords = `${title} ${htmlContent.replace(/<[^>]+>/g, ' ')}`.replace(/\s+/g, ' ').trim();
  const wordCount = plainForWords ? plainForWords.split(' ').length : 0;

  const slug = buildCleanSlug(title, 65);
  const excerpt = buildReaderExcerpt(bodyParagraphsForSummary, title);
  const metaTitle = buildSmartMetaTitle(title, lang);
  const seoMeta = buildSeoMetaDescription(
    headMeta.description,
    title,
    h2Headings,
    bodyParagraphsForSummary,
    lang
  );
  const seoKeywords = buildSeoKeywords(
    headMeta.keywords,
    title,
    h2Headings,
    h3Headings,
    normalized,
    category,
    lang
  );

  return {
    title,
    slug,
    excerpt,
    metaTitle,
    seoMeta,
    seoKeywords,
    imageAlt: title,
    htmlContent,
    stats: {
      h2Count,
      h3Count,
      listCount,
      tableCount,
      boxCount,
      wordCount,
    },
  };
}

/**
 * Enhances semantic Resen HTML for the live Admin Studio preview so it closely mirrors
 * BlogPostDetail.tsx (amber/emerald callout boxes, gold checkmarks, editorial tables).
 * Note: This is strictly for visual preview; Firestore always receives clean semantic htmlContent.
 */
export function buildResenPreviewHtml(semanticHtml: string, lang: 'tr' | 'en' = 'tr'): string {
  if (!semanticHtml) return '';

  // Transform critical & advisory callout paragraphs to match BlogPostDetail.tsx
  let html = semanticHtml.replace(
    /<p><strong>(Kr[iİ]t[iİ]k Uyar[ıI]|Öneml[iİ] Uyar[ıI]|Warning|Critical Warning):<\/strong>\s*([\s\S]*?)<\/p>/gi,
    (_match, title: string, content: string) => {
      const displayTitle = escapeHtml(formatCalloutLabel(title, lang));
      return `<div data-resen-callout="critical" class="my-6 p-5 bg-amber-50/80 border-l-[3.5px] border-amber-600 rounded-sm flex gap-3.5 shadow-sm text-left">
        <div contenteditable="false" class="text-amber-600 shrink-0 mt-0.5 font-bold text-sm select-none">!</div>
        <div class="flex-1 min-w-0">
          <div data-resen-callout-title class="text-brand-navy font-bold text-[10px] tracking-[0.15em] mb-1">${displayTitle}</div>
          <div data-resen-callout-body class="text-brand-navy/85 text-sm font-light leading-relaxed">${content}</div>
        </div>
      </div>`;
    }
  );

  html = html.replace(
    /<p><strong>(Prat[iİ]k Tavs[iİ]ye|Öneml[iİ] Not|Practical Advice|Practical Advisory|Important Note|[iİ]pucu|Not|Note):<\/strong>\s*([\s\S]*?)<\/p>/gi,
    (_match, title: string, content: string) => {
      const displayTitle = escapeHtml(formatCalloutLabel(title, lang));
      return `<div data-resen-callout="advisory" class="my-6 p-5 bg-[#f6f8f6] border-l-[3.5px] border-emerald-600 rounded-sm flex gap-3.5 shadow-sm text-left">
        <div contenteditable="false" class="text-emerald-700 shrink-0 mt-0.5 font-bold text-sm select-none">i</div>
        <div class="flex-1 min-w-0">
          <div data-resen-callout-title class="text-brand-navy font-bold text-[10px] tracking-[0.15em] mb-1">${displayTitle}</div>
          <div data-resen-callout-body class="text-brand-navy/85 text-sm font-light leading-relaxed">${content}</div>
        </div>
      </div>`;
    }
  );

  return html;
}

/**
 * Converts edited HTML from the visual contentEditable preview back into clean semantic HTML
 * so Firestore always stores semantic <p><strong>LABEL:</strong> ...</p> callouts.
 */
export function extractSemanticHtmlFromPreview(
  previewHtml: string,
  lang: 'tr' | 'en' = 'tr'
): string {
  if (!previewHtml) return '';
  if (typeof DOMParser === 'undefined') return previewHtml.trim();

  const doc = new DOMParser().parseFromString(previewHtml, 'text/html');
  const calloutBoxes = Array.from(doc.body.querySelectorAll('[data-resen-callout]'));

  for (const box of calloutBoxes) {
    const titleEl = box.querySelector('[data-resen-callout-title]');
    const bodyEl = box.querySelector('[data-resen-callout-body]');
    const fallbackTitle =
      box.getAttribute('data-resen-callout') === 'critical'
        ? lang === 'tr'
          ? 'KRİTİK UYARI'
          : 'CRITICAL WARNING'
        : lang === 'tr'
        ? 'ÖNEMLİ NOT'
        : 'IMPORTANT NOTE';

    const rawTitle = (titleEl?.textContent || fallbackTitle).replace(/:+$/, '').trim();
    const formattedTitle = formatCalloutLabel(rawTitle || fallbackTitle, lang);
    const bodyInner = (bodyEl?.innerHTML || '').trim();

    const p = doc.createElement('p');
    const strong = doc.createElement('strong');
    strong.textContent = `${formattedTitle}:`;
    p.appendChild(strong);
    if (bodyInner) {
      p.appendChild(doc.createTextNode(' '));
      const temp = doc.createElement('span');
      temp.innerHTML = bodyInner;
      while (temp.firstChild) {
        p.appendChild(temp.firstChild);
      }
    }
    box.replaceWith(p);
  }

  return doc.body.innerHTML.trim();
}
