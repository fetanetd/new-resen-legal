/**
 * 100% client-side, zero-dependency article file reader for Makale Stüdyosu.
 * Supports .docx (native ZIP + DecompressionStream + DOMParser), .md, .markdown, .html, .htm, and .txt.
 */

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024; // 20 MB safety guard
const MAX_XML_ENTRY_BYTES = 25 * 1024 * 1024; // 25 MB decompressed XML safety guard

const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_DIR_SIGNATURE = 0x02014b50;
const LOCAL_FILE_SIGNATURE = 0x04034b50;

const TEXT_EXTENSIONS = ['.md', '.markdown', '.html', '.htm', '.txt'];

interface ZipEntryMeta {
  name: string;
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
  localHeaderOffset: number;
}

interface TextRunSegment {
  text: string;
  bold: boolean;
  italic: boolean;
  isRawMarkdown?: boolean;
}

function isOle2LegacyDoc(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0xd0 &&
    bytes[1] === 0xcf &&
    bytes[2] === 0x11 &&
    bytes[3] === 0xe0 &&
    bytes[4] === 0xa1 &&
    bytes[5] === 0xb1 &&
    bytes[6] === 0x1a &&
    bytes[7] === 0xe1
  );
}

function isZipSignature(bytes: Uint8Array): boolean {
  return bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
}

function findEndOfCentralDirectory(view: DataView, byteLength: number): number {
  const minOffset = Math.max(0, byteLength - 65557);
  for (let offset = byteLength - 22; offset >= minOffset; offset--) {
    if (view.getUint32(offset, true) === EOCD_SIGNATURE) {
      const commentLen = view.getUint16(offset + 20, true);
      if (offset + 22 + commentLen === byteLength) {
        return offset;
      }
    }
  }
  return -1;
}

function parseZipDirectory(buffer: ArrayBuffer): Map<string, ZipEntryMeta> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const eocdOffset = findEndOfCentralDirectory(view, bytes.length);

  if (eocdOffset === -1) {
    throw new Error(
      'Geçerli bir .docx arşivi bulunamadı. Dosya bozuk olabilir; lütfen Word\'de yeniden .docx olarak kaydedin.'
    );
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const centralDirSize = view.getUint32(eocdOffset + 12, true);
  const centralDirOffset = view.getUint32(eocdOffset + 16, true);

  if (centralDirOffset + centralDirSize > bytes.length) {
    throw new Error('Geçersiz .docx arşiv yapısı.');
  }

  const decoder = new TextDecoder('utf-8');
  const entries = new Map<string, ZipEntryMeta>();
  let cursor = centralDirOffset;

  for (let i = 0; i < totalEntries; i++) {
    if (cursor + 46 > bytes.length) break;
    if (view.getUint32(cursor, true) !== CENTRAL_DIR_SIGNATURE) break;

    const compressionMethod = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const uncompressedSize = view.getUint32(cursor + 24, true);
    const fileNameLen = view.getUint16(cursor + 28, true);
    const extraLen = view.getUint16(cursor + 30, true);
    const commentLen = view.getUint16(cursor + 32, true);
    const localHeaderOffset = view.getUint32(cursor + 42, true);

    const nameStart = cursor + 46;
    const nameEnd = nameStart + fileNameLen;
    if (nameEnd > bytes.length) break;

    const name = decoder.decode(bytes.subarray(nameStart, nameEnd));
    entries.set(name, {
      name,
      compressionMethod,
      compressedSize,
      uncompressedSize,
      localHeaderOffset,
    });

    cursor = nameEnd + extraLen + commentLen;
  }

  return entries;
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error(
      'Tarayıcınız .docx açma (DecompressionStream) özelliğini desteklemiyor. Lütfen güncel bir tarayıcı kullanın veya metni doğrudan yapıştırın.'
    );
  }

  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  const payload = new Uint8Array(compressed.byteLength);
  payload.set(compressed);

  const writePromise = writer
    .write(payload)
    .then(() => writer.close())
    .catch((err) => {
      try {
        writer.abort();
      } catch {
        // Ignore abort errors
      }
      throw err;
    });

  const reader = ds.readable.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > MAX_XML_ENTRY_BYTES) {
          await reader.cancel();
          throw new Error('.docx belgesi izin verilen maksimum boyut sınırını aşıyor.');
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  await writePromise;

  const result = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}

async function readZipEntryText(
  buffer: ArrayBuffer,
  entry: ZipEntryMeta
): Promise<string> {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);

  if (entry.uncompressedSize > MAX_XML_ENTRY_BYTES) {
    throw new Error('.docx belgesi izin verilen maksimum boyut sınırını aşıyor.');
  }

  const localOffset = entry.localHeaderOffset;
  if (localOffset + 30 > bytes.length) {
    throw new Error('.docx dosya başlığı okunamadı.');
  }
  if (view.getUint32(localOffset, true) !== LOCAL_FILE_SIGNATURE) {
    throw new Error('.docx dosya kaydı geçersiz.');
  }

  const localNameLen = view.getUint16(localOffset + 26, true);
  const localExtraLen = view.getUint16(localOffset + 28, true);
  const dataStart = localOffset + 30 + localNameLen + localExtraLen;
  const dataEnd = dataStart + entry.compressedSize;

  if (dataEnd > bytes.length || dataEnd < dataStart) {
    throw new Error('.docx veri bloğu eksik veya bozuk.');
  }

  const compressedSlice = bytes.subarray(dataStart, dataEnd);
  let rawBytes: Uint8Array;

  if (entry.compressionMethod === 0) {
    rawBytes = compressedSlice;
  } else if (entry.compressionMethod === 8) {
    rawBytes = await inflateRaw(compressedSlice);
  } else {
    throw new Error(
      `Bu .docx dosyasında desteklenmeyen sıkıştırma yöntemi (${entry.compressionMethod}) kullanılmış.`
    );
  }

  return new TextDecoder('utf-8').decode(rawBytes);
}

function getLocalName(node: Node): string {
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  if (el.localName) return el.localName;
  const parts = el.nodeName.split(':');
  return parts[parts.length - 1] || '';
}

function getElementChildren(parent: Element): Element[] {
  const out: Element[] = [];
  for (let i = 0; i < parent.childNodes.length; i++) {
    const child = parent.childNodes[i];
    if (child.nodeType === 1) {
      out.push(child as Element);
    }
  }
  return out;
}

function findDirectChild(parent: Element, localName: string): Element | null {
  for (let i = 0; i < parent.childNodes.length; i++) {
    const child = parent.childNodes[i];
    if (child.nodeType === 1 && getLocalName(child) === localName) {
      return child as Element;
    }
  }
  return null;
}

function getXmlAttr(el: Element, localAttrName: string): string | null {
  const direct =
    el.getAttribute(localAttrName) ??
    el.getAttribute(`w:${localAttrName}`) ??
    el.getAttribute(`r:${localAttrName}`);
  if (direct !== null) return direct;

  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i];
    const attrLocal = attr.localName || attr.name.split(':').pop() || '';
    if (attrLocal === localAttrName) {
      return attr.value;
    }
  }
  return null;
}

function parseHyperlinkRels(relsXml: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!relsXml) return map;

  const doc = new DOMParser().parseFromString(relsXml, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) return map;

  const allNodes = doc.getElementsByTagName('*');
  for (let i = 0; i < allNodes.length; i++) {
    const el = allNodes[i];
    if (getLocalName(el) !== 'Relationship') continue;
    const id = getXmlAttr(el, 'Id')?.trim();
    const target = getXmlAttr(el, 'Target')?.trim();
    if (!id || !target) continue;
    // Allow only safe http:// or https:// external links
    if (/^https?:\/\//i.test(target) && !/[\u0000-\u001f\u007f\s]/.test(target)) {
      map.set(id, target);
    }
  }

  return map;
}

function parseStyleNames(stylesXml: string | null): Map<string, string> {
  const map = new Map<string, string>();
  if (!stylesXml) return map;

  const doc = new DOMParser().parseFromString(stylesXml, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) return map;

  const allNodes = doc.getElementsByTagName('*');
  for (let i = 0; i < allNodes.length; i++) {
    const el = allNodes[i];
    if (getLocalName(el) !== 'style') continue;
    const styleId = getXmlAttr(el, 'styleId')?.trim();
    const nameEl = findDirectChild(el, 'name');
    const styleName = nameEl ? getXmlAttr(nameEl, 'val')?.trim() : null;
    if (styleId && styleName) {
      map.set(styleId.toLowerCase(), styleName.toLowerCase());
    }
  }

  return map;
}

function detectHeadingPrefix(pStyleVal: string | null, styleNameMap: Map<string, string>): string {
  if (!pStyleVal) return '';
  const raw = pStyleVal.trim().toLowerCase();
  const mapped = styleNameMap.get(raw) || '';
  const candidates = [raw, mapped].filter(Boolean);

  for (const val of candidates) {
    if (
      val === 'heading1' ||
      val === 'heading 1' ||
      val === '1' ||
      val === 'title' ||
      val === 'baslik1' ||
      val === 'başlık 1'
    ) {
      return '# ';
    }
    if (
      val === 'heading2' ||
      val === 'heading 2' ||
      val === '2' ||
      val === 'subtitle' ||
      val === 'baslik2' ||
      val === 'başlık 2'
    ) {
      return '## ';
    }
    if (
      val === 'heading3' ||
      val === 'heading 3' ||
      val === '3' ||
      val === 'heading4' ||
      val === 'heading 4' ||
      val === '4' ||
      val === 'baslik3' ||
      val === 'başlık 3'
    ) {
      return '### ';
    }
  }

  return '';
}

function isFormattingToggleOn(rPr: Element, tagName: string): boolean {
  const el = findDirectChild(rPr, tagName);
  if (!el) return false;
  const val = getXmlAttr(el, 'val')?.trim().toLowerCase();
  return val !== '0' && val !== 'false';
}

function extractRunSegment(runEl: Element): TextRunSegment | null {
  const rPr = findDirectChild(runEl, 'rPr');
  const bold = rPr ? isFormattingToggleOn(rPr, 'b') : false;
  const italic = rPr ? isFormattingToggleOn(rPr, 'i') : false;

  let text = '';
  for (const child of getElementChildren(runEl)) {
    const name = getLocalName(child);
    if (name === 't') {
      text += child.textContent || '';
    } else if (name === 'tab') {
      text += ' ';
    } else if (name === 'br' || name === 'cr') {
      text += '\n';
    }
  }

  if (!text) return null;
  return { text, bold, italic };
}

function renderMergedSegments(segments: TextRunSegment[]): string {
  // Merge consecutive text runs with identical bold/italic flags to prevent broken "**a****b**"
  const merged: TextRunSegment[] = [];
  for (const seg of segments) {
    const prev = merged[merged.length - 1];
    if (
      prev &&
      !prev.isRawMarkdown &&
      !seg.isRawMarkdown &&
      prev.bold === seg.bold &&
      prev.italic === seg.italic
    ) {
      prev.text += seg.text;
    } else {
      merged.push({ ...seg });
    }
  }

  return merged
    .map((seg) => {
      if (seg.isRawMarkdown) return seg.text;
      if (!seg.bold && !seg.italic) return seg.text;

      // Preserve leading/trailing whitespace outside Markdown emphasis markers
      const match = seg.text.match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!match || !match[2]) return seg.text;
      const [, leading, core, trailing] = match;

      let formatted = core;
      if (seg.bold && seg.italic) {
        formatted = `***${core}***`;
      } else if (seg.bold) {
        formatted = `**${core}**`;
      } else if (seg.italic) {
        formatted = `*${core}*`;
      }
      return `${leading}${formatted}${trailing}`;
    })
    .join('');
}

function collectInlineSegments(
  parentEl: Element,
  relsMap: Map<string, string>
): TextRunSegment[] {
  const segments: TextRunSegment[] = [];

  for (const child of getElementChildren(parentEl)) {
    const name = getLocalName(child);
    if (name === 'r') {
      const seg = extractRunSegment(child);
      if (seg) segments.push(seg);
    } else if (name === 'hyperlink') {
      const rId = getXmlAttr(child, 'id')?.trim();
      const targetUrl = rId ? relsMap.get(rId) : undefined;
      const innerSegments = collectInlineSegments(child, relsMap);
      const innerText = renderMergedSegments(innerSegments).replace(/\s+/g, ' ').trim();

      if (targetUrl && innerText) {
        const safeLabel = innerText.replace(/\[/g, '(').replace(/\]/g, ')');
        const safeUrl = targetUrl.replace(/\(/g, '%28').replace(/\)/g, '%29');
        segments.push({
          text: `[${safeLabel}](${safeUrl})`,
          bold: false,
          italic: false,
          isRawMarkdown: true,
        });
      } else if (innerText) {
        segments.push({ text: innerText, bold: false, italic: false, isRawMarkdown: true });
      }
    } else if (name === 'ins' || name === 'smartTag') {
      segments.push(...collectInlineSegments(child, relsMap));
    } else if (name === 'sdt') {
      const sdtContent = findDirectChild(child, 'sdtContent');
      if (sdtContent) {
        segments.push(...collectInlineSegments(sdtContent, relsMap));
      }
    }
    // Intentionally skip w:del (deleted tracked changes), w:pPr, w:bookmarkStart, etc.
  }

  return segments;
}

function convertParagraphToMarkdown(
  pEl: Element,
  relsMap: Map<string, string>,
  styleNameMap: Map<string, string>
): { text: string; isListItem: boolean; isHeading: boolean } {
  const pPr = findDirectChild(pEl, 'pPr');
  const pStyleEl = pPr ? findDirectChild(pPr, 'pStyle') : null;
  const pStyleVal = pStyleEl ? getXmlAttr(pStyleEl, 'val') : null;
  const headingPrefix = detectHeadingPrefix(pStyleVal, styleNameMap);
  const hasNumPr = Boolean(pPr && findDirectChild(pPr, 'numPr'));

  const segments = collectInlineSegments(pEl, relsMap);
  let text = renderMergedSegments(segments)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .trim();

  if (!text) {
    return { text: '', isListItem: false, isHeading: false };
  }

  if (headingPrefix) {
    // Strip wrapping **...** on headings since headings are already styled bold
    const unwrapped = text.replace(/^\*\*([\s\S]+)\*\*$/, '$1').trim();
    return {
      text: `${headingPrefix}${unwrapped.replace(/\n+/g, ' ')}`,
      isListItem: false,
      isHeading: true,
    };
  }

  if (hasNumPr) {
    // Avoid duplicating a bullet if the Word text already starts with "- " or "• "
    const cleanedItem = text.replace(/^(?:[-*•▪▸])\s+/, '').replace(/\n+/g, ' ').trim();
    return {
      text: `- ${cleanedItem}`,
      isListItem: true,
      isHeading: false,
    };
  }

  return { text, isListItem: false, isHeading: false };
}

function convertTableToMarkdown(
  tblEl: Element,
  relsMap: Map<string, string>,
  styleNameMap: Map<string, string>
): string {
  const rows: string[][] = [];

  for (const child of getElementChildren(tblEl)) {
    if (getLocalName(child) !== 'tr') continue;
    const cells: string[] = [];

    for (const cellEl of getElementChildren(child)) {
      if (getLocalName(cellEl) !== 'tc') continue;
      const cellParts: string[] = [];

      for (const cellChild of getElementChildren(cellEl)) {
        if (getLocalName(cellChild) === 'p') {
          const parsed = convertParagraphToMarkdown(cellChild, relsMap, styleNameMap);
          if (parsed.text) {
            cellParts.push(
              parsed.text
                .replace(/^#{1,6}\s+/, '')
                .replace(/\n+/g, ' ')
                .trim()
            );
          }
        }
      }

      const cellText = cellParts
        .join(' ')
        .replace(/\|/g, '/')
        .replace(/\s+/g, ' ')
        .trim();
      cells.push(cellText);
    }

    if (cells.length > 0 && cells.some((c) => c.length > 0)) {
      rows.push(cells);
    }
  }

  if (rows.length === 0) return '';

  const colCount = Math.max(...rows.map((r) => r.length));
  const padRow = (row: string[]) => {
    const padded = [...row];
    while (padded.length < colCount) padded.push('');
    return `| ${padded.join(' | ')} |`;
  };

  const lines: string[] = [
    padRow(rows[0]),
    `| ${Array(colCount).fill('---').join(' | ')} |`,
    ...rows.slice(1).map(padRow),
  ];

  return lines.join('\n');
}

function convertDocxXmlToMarkdown(
  documentXml: string,
  relsXml: string | null,
  stylesXml: string | null
): string {
  const doc = new DOMParser().parseFromString(documentXml, 'application/xml');
  if (doc.getElementsByTagName('parsererror').length > 0) {
    throw new Error('.docx belge içeriği (document.xml) çözümlenemedi.');
  }

  let bodyEl: Element | null = null;
  const allElements = doc.getElementsByTagName('*');
  for (let i = 0; i < allElements.length; i++) {
    if (getLocalName(allElements[i]) === 'body') {
      bodyEl = allElements[i];
      break;
    }
  }

  if (!bodyEl) {
    throw new Error('.docx belgesinde metin gövdesi bulunamadı.');
  }

  const relsMap = parseHyperlinkRels(relsXml);
  const styleNameMap = parseStyleNames(stylesXml);

  const blocks: string[] = [];
  let pendingListItems: string[] = [];

  const flushList = () => {
    if (pendingListItems.length > 0) {
      blocks.push(pendingListItems.join('\n'));
      pendingListItems = [];
    }
  };

  const processBodyContainer = (container: Element) => {
    for (const child of getElementChildren(container)) {
      const name = getLocalName(child);
      if (name === 'p') {
        const parsed = convertParagraphToMarkdown(child, relsMap, styleNameMap);
        if (!parsed.text) continue;
        if (parsed.isListItem) {
          pendingListItems.push(parsed.text);
        } else {
          flushList();
          blocks.push(parsed.text);
        }
      } else if (name === 'tbl') {
        flushList();
        const tableMd = convertTableToMarkdown(child, relsMap, styleNameMap);
        if (tableMd) {
          blocks.push(tableMd);
        }
      } else if (name === 'sdt') {
        const sdtContent = findDirectChild(child, 'sdtContent');
        if (sdtContent) {
          processBodyContainer(sdtContent);
        }
      }
    }
  };

  processBodyContainer(bodyEl);
  flushList();

  return blocks.join('\n\n').trim();
}

async function readDocxFile(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (isOle2LegacyDoc(bytes)) {
    throw new Error(
      "Eski .doc formatı desteklenmiyor; lütfen dosyayı Word'de .docx olarak kaydedip yükleyin."
    );
  }

  if (!isZipSignature(bytes)) {
    throw new Error(
      "Geçerli bir .docx dosyası değil. Lütfen dosyanın Word (.docx) formatında kaydedildiğinden emin olun."
    );
  }

  const entries = parseZipDirectory(buffer);
  const documentEntry = entries.get('word/document.xml');
  if (!documentEntry) {
    throw new Error(
      'Geçerli bir .docx arşivi değil (word/document.xml bulunamadı). Lütfen dosyayı Word üzerinden .docx olarak yeniden kaydedin.'
    );
  }

  const relsEntry = entries.get('word/_rels/document.xml.rels');
  const stylesEntry = entries.get('word/styles.xml');

  const [documentXml, relsXml, stylesXml] = await Promise.all([
    readZipEntryText(buffer, documentEntry),
    relsEntry ? readZipEntryText(buffer, relsEntry).catch(() => null) : Promise.resolve(null),
    stylesEntry ? readZipEntryText(buffer, stylesEntry).catch(() => null) : Promise.resolve(null),
  ]);

  const markdown = convertDocxXmlToMarkdown(documentXml, relsXml, stylesXml);
  if (!markdown) {
    throw new Error('Seçilen .docx dosyasında okunabilir metin içeriği bulunamadı.');
  }

  return markdown;
}

export async function readArticleFile(file: File): Promise<string> {
  if (!file) {
    throw new Error('Lütfen geçerli bir dosya seçin.');
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Dosya boyutu çok büyük (maksimum 20 MB).');
  }

  const lowerName = (file.name || '').trim().toLowerCase();
  const mimeType = (file.type || '').trim().toLowerCase();

  if (lowerName.endsWith('.doc') || mimeType === 'application/msword') {
    throw new Error(
      "Eski .doc formatı desteklenmiyor; lütfen dosyayı Word'de .docx olarak kaydedip yükleyin."
    );
  }

  if (
    lowerName.endsWith('.docx') ||
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return await readDocxFile(file);
  }

  const hasTextExtension = TEXT_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasKnownUnsupportedExtension =
    lowerName.includes('.') && !hasTextExtension && !lowerName.endsWith('.docx');

  if (
    hasTextExtension ||
    (!hasKnownUnsupportedExtension &&
      (mimeType.startsWith('text/') || mimeType === 'application/xhtml+xml'))
  ) {
    return await file.text();
  }

  throw new Error(
    'Desteklenmeyen dosya formatı. Lütfen .docx, .md, .html veya .txt uzantılı bir dosya yükleyin.'
  );
}
