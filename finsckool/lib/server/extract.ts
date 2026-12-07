// Server-side document extraction for the preview. Files are parsed in memory and are
// never written to disk, executed or retained. Macros are never run: XLSX/DOCX are read
// as zipped XML only and macro-enabled formats are rejected outright.
import 'server-only';
import type { Cell, Extracted } from '@/features/ai/generator';

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;      // Netlify function payload limit is ~6 MB
export const ALLOWED_EXT = ['pdf', 'xlsx', 'xls', 'csv', 'docx', 'txt'] as const;

export class UploadError extends Error { constructor(public code: string, message: string, public status = 400) { super(message); } }

const startsWith = (b: Uint8Array, sig: number[]) => sig.every((x, i) => b[i] === x);
const ZIP = [0x50, 0x4b, 0x03, 0x04], PDF = [0x25, 0x50, 0x44, 0x46], OLE = [0xd0, 0xcf, 0x11, 0xe0];

export function validateUpload(name: string, bytes: Uint8Array) {
  const safeName = name.replace(/[^\w.\- ()]/g, '_').slice(0, 120);
  const ext = safeName.toLowerCase().split('.').pop() || '';
  if (/\.(xlsm|xlsb|docm|xltm|dotm)$/i.test(safeName)) throw new UploadError('MACRO_FILE', 'Macro-enabled files are not accepted.');
  if (!(ALLOWED_EXT as readonly string[]).includes(ext)) throw new UploadError('UNSUPPORTED_TYPE', `Unsupported file type ".${ext}". Allowed: ${ALLOWED_EXT.join(', ').toUpperCase()}.`);
  if (bytes.length === 0) throw new UploadError('EMPTY_FILE', 'The file is empty.');
  if (bytes.length > MAX_UPLOAD_BYTES) throw new UploadError('TOO_LARGE', 'File exceeds the 4 MB preview limit.', 413);
  // The extension must agree with the file signature (content sniffing, not trusting the name).
  if (ext === 'pdf' && !startsWith(bytes, PDF)) throw new UploadError('SIGNATURE_MISMATCH', 'File content is not a valid PDF.');
  if ((ext === 'xlsx' || ext === 'docx') && !startsWith(bytes, ZIP)) throw new UploadError('SIGNATURE_MISMATCH', `File content is not a valid .${ext} document.`);
  if (ext === 'xls' && !startsWith(bytes, OLE)) throw new UploadError('SIGNATURE_MISMATCH', 'File content is not a valid .xls workbook.');
  if ((ext === 'csv' || ext === 'txt') && bytes.subarray(0, 2000).some((b) => b === 0)) throw new UploadError('SIGNATURE_MISMATCH', 'Text file contains binary content.');
  return { safeName, ext };
}

export function parseCsv(text: string): Cell[][] {
  const rows: string[][] = []; let row: string[] = []; let cur = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; rows.push(row); row = []; }
    else cur += ch;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== '')).map((r) => r.map((c): Cell => { const t = c.trim(); return t === '' ? null : /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : t; }));
}

export async function extractDocument(name: string, bytes: Uint8Array): Promise<Extracted> {
  const { safeName, ext } = validateUpload(name, bytes);
  const base: Extracted = { name: safeName, format: ext.toUpperCase(), kind: 'TEXT', sheets: [], pages: [], warnings: [] };
  const utf8 = () => new TextDecoder('utf-8', { fatal: false }).decode(bytes);

  if (ext === 'csv') return { ...base, kind: 'TABULAR', sheets: [{ name: safeName.replace(/\.csv$/i, ''), rows: parseCsv(utf8()).slice(0, 2000) }] };
  if (ext === 'txt') return { ...base, pages: [{ page: 1, text: utf8().slice(0, 200_000) }] };
  if (ext === 'xls') throw new UploadError('NEEDS_PRODUCTION_SERVICE', 'Legacy .xls workbooks are extracted by the production document service (Pandas). Save the file as .xlsx or .csv to use it in the preview.', 422);
  if (ext === 'xlsx') {
    const { default: readXlsx } = await import('read-excel-file/node');
    const sheets = (await readXlsx(Buffer.from(bytes))) as unknown as { sheet: string; data: unknown[][] }[];
    return {
      ...base, kind: 'TABULAR',
      sheets: sheets.slice(0, 20).map((s) => ({ name: s.sheet, rows: s.data.slice(0, 2000).map((r) => r.map((c) => (c == null ? null : typeof c === 'number' ? c : c instanceof Date ? c.toISOString().slice(0, 10) : String(c)))) })),
    };
  }
  if (ext === 'pdf') {
    const { extractText, getDocumentProxy } = await import('unpdf');
    const pdf = await getDocumentProxy(new Uint8Array(bytes));
    const { text } = await extractText(pdf, { mergePages: false });
    const pages = (text as string[]).map((t, i) => ({ page: i + 1, text: t })).slice(0, 200);
    if (pages.every((p) => p.text.trim().length < 20)) base.warnings.push('No selectable text found. Scanned PDFs need OCR, which runs in the production document service.');
    return { ...base, pages };
  }
  // docx
  const mammoth = await import('mammoth');
  const { value } = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
  return { ...base, pages: [{ page: 1, text: value.slice(0, 200_000) }] };
}

export function previewOf(doc: Extracted): string {
  if (doc.kind === 'TABULAR') return doc.sheets.map((s) => `[${s.name}]\n` + s.rows.slice(0, 14).map((r) => r.map((c) => c ?? '').join(' | ')).join('\n')).join('\n\n').slice(0, 2400);
  return doc.pages.map((p) => p.text).join('\n\n').slice(0, 2400);
}
