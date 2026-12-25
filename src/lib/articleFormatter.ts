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
  /^(?:⚠️\s*)?(?:\*\*)?(Kritik Uyarı|Önemli Uyarı|Warning|Critical Warning)\s*:?\s*(?:\*\*)?:?\s*(.*)$/i;

const ADVISORY_PREFIX_RE =
  /^(?:💡\s*)?(?:\*\*)?(Pratik Tavsiye|Önemli Not|Practical Advice|Practical Advisory|Important Note|İpucu|Not|Note)\s*:\s*(?:\*\*)?\s*(.*)$/i;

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
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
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

function formatCalloutParagraph(line: string): { html: string; isBox: boolean } {
  const trimmed = line.trim();

  const critMatch = trimmed.match(CRITICAL_PREFIX_RE);
  if (critMatch) {
    const prefix = critMatch[1].trim();
    const rest = critMatch[2].trim();
    return {
      html: `<p><strong>${escapeHtml(prefix)}:</strong> ${formatInlineMarkdown(rest)}</p>`,
      isBox: true,
    };
  }

  const advMatch = trimmed.match(ADVISORY_PREFIX_RE);
  if (advMatch) {
    const prefix = advMatch[1].trim();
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

function trimCleanlyToLimit(text: string, maxLen: number, addEllipsisIfTruncated = false): string {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) return normalized;

  const targetLen = addEllipsisIfTruncated ? maxLen - 3 : maxLen;
  const slice = normalized.slice(0, targetLen + 1);
  const lastSpace = slice.lastIndexOf(' ');
  let cut = lastSpace > Math.floor(targetLen * 0.5) ? slice.slice(0, lastSpace) : slice.slice(0, targetLen);
  cut = cut.replace(/[,;:\-–—\s]+$/, '').trim();

  if (addEllipsisIfTruncated) {
    return `${cut}...`;
  }
  return cut;
}

function buildSeoSummary(bodyParagraphs: string[], fallbackTitle: string): string {
  let combined = '';
  for (const para of bodyParagraphs) {
    const clean = stripInlineMarkdown(para);
    if (!clean) continue;
    combined = combined ? `${combined} ${clean}` : clean;
    if (combined.length >= 155) break;
  }

  if (!combined) {
    combined = fallbackTitle;
  }

  if (combined.length <= 155) {
    return combined;
  }

  // Prefer ending cleanly at a sentence boundary between 135 and 155 chars if available
  const windowText = combined.slice(0, 155);
  const lastSentenceEnd = Math.max(
    windowText.lastIndexOf('. '),
    windowText.lastIndexOf('? '),
    windowText.lastIndexOf('! ')
  );
  if (lastSentenceEnd >= 120) {
    return windowText.slice(0, lastSentenceEnd + 1).trim();
  }

  return trimCleanlyToLimit(combined, 155, true);
}

function buildSeoKeywords(
  title: string,
  h2Headings: string[],
  category: string,
  lang: 'tr' | 'en'
): string {
  const keywords: string[] = [];
  const seen = new Set<string>();

  const pushKeyword = (raw: string) => {
    const cleaned = stripInlineMarkdown(raw)
      .replace(/[?!.:;()"'“”‘’]/g, '')
      .replace(/^\d+[.)]\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleaned || cleaned.length < 3) return;

    const lower = cleaned.toLocaleLowerCase(lang === 'tr' ? 'tr-TR' : 'en-US');
    if (KNOWN_SECTION_HEADINGS.has(lower)) return;
    if (seen.has(lower)) return;

    // Keep keyword phrases concise (<= 48 chars)
    const finalKw = cleaned.length > 48 ? trimCleanlyToLimit(cleaned, 48, false) : cleaned;
    const finalLower = finalKw.toLocaleLowerCase(lang === 'tr' ? 'tr-TR' : 'en-US');
    if (!finalKw || seen.has(finalLower)) return;

    seen.add(finalLower);
    keywords.push(finalKw);
  };

  // 1. Title phrases split on ? : - |
  const titleParts = title.split(/[?:|\-–—]/).map((p) => p.trim()).filter(Boolean);
  for (const part of titleParts) {
    pushKeyword(part);
    if (keywords.length >= 2) break;
  }
  if (keywords.length === 0) {
    pushKeyword(title);
  }

  // 2. Category
  if (category && category.trim()) {
    pushKeyword(category);
  }

  // 3. Informative H2 headings
  for (const heading of h2Headings) {
    if (keywords.length >= 7) break;
    pushKeyword(heading);
  }

  // 4. Fallback brand/practice terms to keep 6–8 total keywords
  const defaults =
    lang === 'tr'
      ? ['Resen Hukuk', 'Türk hukuku', 'hukuki danışmanlık', 'mevzuat rehberi', 'avukatlık hizmeti']
      : ['Resen Legal', 'Turkish law', 'legal consultancy', 'legal guide', 'Turkey lawyers'];

  for (const d of defaults) {
    if (keywords.length >= 7) break;
    pushKeyword(d);
  }

  return keywords.slice(0, 8).join(', ');
}

export function formatPlainTextToResenArticle(
  rawText: string,
  lang: 'tr' | 'en',
  category: string,
  includeDefaultDisclaimer: boolean
): FormattedResenArticle {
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
        const calloutCheck = formatCalloutParagraph(quoteText);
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
      const { html, isBox } = formatCalloutParagraph(joined);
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

  const slug = generateSlug(title);
  const summary = buildSeoSummary(bodyParagraphsForSummary, title);
  const metaTitle = trimCleanlyToLimit(title, 60, false);
  const seoKeywords = buildSeoKeywords(title, h2Headings, category, lang);

  return {
    title,
    slug,
    excerpt: summary,
    metaTitle,
    seoMeta: summary,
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
export function buildResenPreviewHtml(semanticHtml: string): string {
  if (!semanticHtml) return '';

  // Transform critical & advisory callout paragraphs to match BlogPostDetail.tsx
  let html = semanticHtml.replace(
    /<p><strong>(Kritik Uyarı|Önemli Uyarı|Warning|Critical Warning):<\/strong>\s*([\s\S]*?)<\/p>/gi,
    (_match, title: string, content: string) =>
      `<div class="my-6 p-5 bg-amber-50/80 border-l-[3.5px] border-amber-600 rounded-sm flex gap-3.5 shadow-sm text-left">
        <div class="text-amber-600 shrink-0 mt-0.5 font-bold text-sm">!</div>
        <div>
          <div class="text-brand-navy font-bold text-[10px] uppercase tracking-[0.15em] mb-1">${title}</div>
          <div class="text-brand-navy/85 text-sm font-light leading-relaxed">${content}</div>
        </div>
      </div>`
  );

  html = html.replace(
    /<p><strong>(Pratik Tavsiye|Önemli Not|Practical Advice|Practical Advisory|Important Note|İpucu|Not|Note):<\/strong>\s*([\s\S]*?)<\/p>/gi,
    (_match, title: string, content: string) =>
      `<div class="my-6 p-5 bg-[#f6f8f6] border-l-[3.5px] border-emerald-600 rounded-sm flex gap-3.5 shadow-sm text-left">
        <div class="text-emerald-700 shrink-0 mt-0.5 font-bold text-sm">i</div>
        <div>
          <div class="text-brand-navy font-bold text-[10px] uppercase tracking-[0.15em] mb-1">${title}</div>
          <div class="text-brand-navy/85 text-sm font-light leading-relaxed">${content}</div>
        </div>
      </div>`
  );

  return html;
}
