import { fail, guard, ok, requireRole } from '@/lib/server/api';
import { extractDocument, MAX_UPLOAD_BYTES, previewOf, UploadError } from '@/lib/server/extract';
export const runtime = 'nodejs';

// Secure upload + extraction. The file is validated (extension allow-list, size, magic bytes,
// macro formats rejected), parsed in memory and discarded. Production adds malware scanning
// and private object storage with expiring signed URLs.
export async function POST(req: Request) {
  const g = guard(req, 'doc-extract', 20); if (g) return g;
  const auth = await requireRole(['SUPER_ADMIN', 'ADMIN', 'ASSESSMENT_MANAGER', 'CONTENT_MANAGER']); if ('error' in auth) return auth.error;
  let form: FormData;
  try { form = await req.formData(); } catch { return fail(400, 'INVALID_REQUEST', 'Expected multipart/form-data with a "file" field.'); }
  const file = form.get('file');
  if (!(file instanceof File)) return fail(400, 'INVALID_REQUEST', 'No file was uploaded.');
  if (file.size > MAX_UPLOAD_BYTES) return fail(413, 'TOO_LARGE', 'File exceeds the 4 MB preview limit.');
  try {
    const doc = await extractDocument(file.name, new Uint8Array(await file.arrayBuffer()));
    return ok({
      document: doc, preview: previewOf(doc),
      meta: { name: doc.name, format: doc.format, sizeBytes: file.size, kind: doc.kind, sheets: doc.sheets.length, pages: doc.pages.length, tables: doc.sheets.length },
      storage: 'not-retained-in-preview',
    });
  } catch (e: any) {
    if (e instanceof UploadError) return fail(e.status, e.code, e.message);
    return fail(422, 'EXTRACTION_FAILED', 'The document could not be read. It may be corrupted or password protected.');
  }
}
