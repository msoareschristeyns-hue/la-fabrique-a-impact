import type { ProofZip } from './proofZip';

const children = (element: Element, name: string) => Array.from(element.children).filter(child => child.localName === name);
const nodes = (element: Element, name: string) => Array.from(element.getElementsByTagNameNS('*', name));
const attr = (element: Element | undefined, name: string) =>
  element && Array.from(element.attributes).find(attribute => attribute.localName === name)?.value;
const first = (element: Element, name: string) => children(element, name)[0];
const relationshipId = (element: Element) => element.getAttribute('r:id') ??
  element.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
const parser = () => new DOMParser();

async function xml(zip: ProofZip, path: string) {
  const doc = parser().parseFromString(new TextDecoder().decode(await zip.read(path)), 'application/xml');
  if (doc.getElementsByTagName('parsererror').length) throw Error('Le document bureautique ne peut pas être affiché.');
  return doc.documentElement;
}

function relativePath(folder: string, target: string) {
  const path = target.startsWith('/') ? target.slice(1) : folder + target;
  if (path.includes('\\') || path.includes(':')) return undefined;
  const segments: string[] = [];
  for (const part of path.split('/')) {
    if (part === '..') { if (!segments.length) return undefined; segments.pop(); }
    else if (part && part !== '.') segments.push(part);
  }
  return segments.join('/');
}

async function relationships(zip: ProofZip, path: string, folder: string) {
  const targets = new Map<string, string>();
  if (!zip.has(path)) return targets;
  for (const relation of children(await xml(zip, path), 'Relationship')) {
    const id = relation.getAttribute('Id');
    const target = relation.getAttribute('Target');
    if (!id || !target || relation.getAttribute('TargetMode') === 'External') continue;
    const internal = relativePath(folder, target);
    if (internal) targets.set(id, internal);
  }
  return targets;
}

type Segment = { text: string; bold: boolean } | { image: string };
export type ProofParagraph = { segments: Segment[]; heading: boolean };
export type WordProofBlock = { paragraph: ProofParagraph } | { rows: ProofParagraph[][][] };
export type WordProof = { blocks: WordProofBlock[]; images: Record<string, Blob> };

function paragraph(element: Element): ProofParagraph {
  const segments: Segment[] = [];
  const heading = /^(title|titre|heading|rubrique)/i.test(attr(first(first(element, 'pPr') ?? element, 'pStyle'), 'val') ?? '');
  for (const run of nodes(element, 'r')) {
    const boldTag = first(first(run, 'rPr') ?? run, 'b');
    const bold = !!boldTag && !['0', 'false', 'off'].includes(attr(boldTag, 'val') ?? '');
    const texts = Array.from(run.children).flatMap(item => {
      if (item.localName === 't') return [item.textContent ?? ''];
      if (item.localName === 'br' || item.localName === 'cr') return ['\n'];
      if (item.localName === 'tab') return ['\t'];
      return [];
    }).join('');
    if (texts) segments.push({ text: texts, bold });
    for (const image of nodes(run, 'blip')) {
      const id = attr(image, 'embed');
      if (id) segments.push({ image: id });
    }
  }
  return { segments, heading };
}

export async function readWordProof(zip: ProofZip): Promise<WordProof> {
  const body = first(await xml(zip, 'word/document.xml'), 'body');
  if (!body) throw Error('Le document ne contient pas de contenu à afficher.');
  const blocks: WordProofBlock[] = [];
  const imageIds = new Set<string>();
  const collect = (element: Element) => {
    const value = paragraph(element);
    for (const segment of value.segments) if ('image' in segment) imageIds.add(segment.image);
    return value;
  };
  for (const item of Array.from(body.children)) {
    if (item.localName === 'p') blocks.push({ paragraph: collect(item) });
    if (item.localName === 'tbl') {
      blocks.push({ rows: children(item, 'tr').map(row => children(row, 'tc')
        .map(cell => children(cell, 'p').map(collect))) });
    }
  }
  const images: Record<string, Blob> = Object.create(null);
  if (imageIds.size) {
    const paths = await relationships(zip, 'word/_rels/document.xml.rels', 'word/');
    let remaining = 20 * 1024 * 1024;
    for (const id of imageIds) {
      const path = paths.get(id);
      const extension = path?.split('.').pop()?.toLowerCase();
      const mime = extension === 'jpg' || extension === 'jpeg' ? 'image/jpeg'
        : extension === 'png' || extension === 'gif' || extension === 'webp' ? 'image/' + extension : undefined;
      if (!mime || !path || !path.startsWith('word/media/') || remaining <= 0) continue;
      try {
        const bytes = Uint8Array.from(await zip.read(path, remaining));
        remaining -= bytes.byteLength;
        images[id] = new Blob([bytes.buffer], { type: mime });
      } catch {
        // An unavailable image does not prevent display of the text and tables.
      }
    }
  }
  return { blocks, images };
}

type Sheet = { name: string; path: string };
export const sheetPreviewRows = 250;
export const sheetPreviewColumns = 40;

export async function readProofWorkbook(zip: ProofZip) {
  const [book, targets, strings] = await Promise.all([
    xml(zip, 'xl/workbook.xml'),
    relationships(zip, 'xl/_rels/workbook.xml.rels', 'xl/'),
    zip.has('xl/sharedStrings.xml') ? xml(zip, 'xl/sharedStrings.xml') : Promise.resolve(undefined),
  ]);
  const shared = strings ? children(strings, 'si').map(item => nodes(item, 't').map(text => text.textContent ?? '').join('')) : [];
  const tabs: Sheet[] = [];
  for (const sheet of nodes(book, 'sheet')) {
    const path = targets.get(relationshipId(sheet) ?? '');
    if (path && path.startsWith('xl/worksheets/')) tabs.push({ name: sheet.getAttribute('name') ?? 'Feuille', path });
  }
  if (!tabs.length) throw Error('Le classeur ne contient pas de feuille à afficher.');
  return {
    sheets: tabs,
    async readSheet(sheet: Sheet) {
      const root = await xml(zip, sheet.path);
      const sheetRows = nodes(root, 'row');
      const rows = new Map<number, string[]>();
      let width = 0;
      let truncated = false;
      for (const row of sheetRows) {
        const number = Number(row.getAttribute('r')) || rows.size + 1;
        if (number > sheetPreviewRows) { truncated = true; break; }
        const values: string[] = [];
        for (const cell of children(row, 'c')) {
          const letters = cell.getAttribute('r')?.match(/^[A-Z]+/)?.[0];
          const column = letters ? [...letters].reduce((value, char) => value * 26 + char.charCodeAt(0) - 64, 0) : values.length + 1;
          if (column > sheetPreviewColumns) { truncated = true; continue; }
          const type = cell.getAttribute('t');
          const value = first(cell, 'v')?.textContent ?? '';
          values[column - 1] = type === 's' ? shared[Number(value)] ?? ''
            : type === 'inlineStr' ? nodes(cell, 't').map(text => text.textContent ?? '').join('')
            : type === 'b' ? value === '1' ? 'VRAI' : 'FAUX' : value;
          width = Math.max(width, column);
        }
        if (number >= 1) rows.set(number, values);
      }
      const height = Math.max(0, ...rows.keys());
      return {
        truncated,
        rows: Array.from({ length: height }, (_, i) =>
          Array.from({ length: width }, (_, j) => rows.get(i + 1)?.[j] ?? '')),
      };
    },
  };
}
