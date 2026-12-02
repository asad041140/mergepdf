import { degrees, PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import type { UploadedPdfFile } from '../../types/pdf';
import { mergePdfFiles, PdfMergeError } from '../pdfMerger';
import {
  MAX_FILE_SIZE_BYTES,
  MAX_TOTAL_SIZE_BYTES,
  validatePdfFile,
} from '../pdfValidator';

async function createSamplePdfFile(
  name: string,
  pages: Array<{ width: number; height: number; rotate?: number }>
): Promise<File> {
  const doc = await PDFDocument.create();
  for (const spec of pages) {
    const page = doc.addPage([spec.width, spec.height]);
    if (typeof spec.rotate === 'number') {
      page.setRotation(degrees(spec.rotate));
    }
    page.drawText(`${name} (${spec.width}x${spec.height})`, {
      x: 20,
      y: Math.max(20, spec.height - 40),
      size: 12,
    });
  }
  const bytes = await doc.save();
  return new File([bytes as Uint8Array<ArrayBuffer>], name, {
    type: 'application/pdf',
    lastModified: 1700000000000,
  });
}

function createZeroPagePdfFile(name: string): File {
  const zeroPagePdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [] /Count 0 >> endobj
xref
0 3
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
trailer << /Size 3 /Root 1 0 R >>
startxref
116
%%EOF`;
  return new File([zeroPagePdf], name, { type: 'application/pdf' });
}

function createEncryptedPdfFile(name: string): File {
  const encryptedSample = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >> endobj
4 0 obj << /Filter /Standard /V 1 /R 2 /O (abc) /U (def) /P -4 >> endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000190 00000 n 
trailer << /Size 5 /Root 1 0 R /Encrypt 4 0 R >>
startxref
270
%%EOF`;
  return new File([encryptedSample], name, { type: 'application/pdf' });
}

describe('pdfValidator', () => {
  it('accepts a valid PDF and returns accurate page count', async () => {
    const file = await createSamplePdfFile('valid.pdf', [
      { width: 400, height: 600 },
      { width: 800, height: 500 },
    ]);
    const result = await validatePdfFile(file, [], 0);
    expect(result).toEqual({ valid: true, pageCount: 2 });
  });

  it('rejects empty 0-byte files', async () => {
    const empty = new File([], 'empty.pdf', { type: 'application/pdf' });
    const result = await validatePdfFile(empty, [], 0);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.code).toBe('EMPTY_FILE');
  });

  it('rejects non-PDF file types', async () => {
    const text = new File(['hello world'], 'notes.txt', { type: 'text/plain' });
    const result = await validatePdfFile(text, [], 0);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.code).toBe('INVALID_TYPE');
  });

  it('rejects files missing the %PDF- header signature', async () => {
    const fakePdf = new File(['Not a real PDF'], 'fake.pdf', { type: 'application/pdf' });
    const result = await validatePdfFile(fakePdf, [], 0);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.code).toBe('INVALID_SIGNATURE');
  });

  it('rejects corrupted PDF documents', async () => {
    const corrupted = new File(['%PDF-1.7\n1 0 obj\n<< /Broken >>\n%%EOF'], 'broken.pdf', {
      type: 'application/pdf',
    });
    const result = await validatePdfFile(corrupted, [], 0);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.code).toBe('CORRUPTED_PDF');
  });

  it('rejects encrypted PDF documents without bypassing encryption', async () => {
    const encrypted = createEncryptedPdfFile('secret.pdf');
    const result = await validatePdfFile(encrypted, [], 0);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.code).toBe('ENCRYPTED_PDF');
  });

  it('rejects PDFs containing 0 pages', async () => {
    const zeroPages = createZeroPagePdfFile('zero.pdf');
    const result = await validatePdfFile(zeroPages, [], 0);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.code).toBe('EMPTY_PAGES');
  });

  it('rejects duplicate files based on name, size, and lastModified', async () => {
    const file = await createSamplePdfFile('dup.pdf', [{ width: 300, height: 300 }]);
    const existing: UploadedPdfFile[] = [
      {
        id: '1',
        file,
        name: file.name,
        size: file.size,
        lastModified: file.lastModified,
        pageCount: 1,
      },
    ];
    const result = await validatePdfFile(file, existing, file.size);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.code).toBe('DUPLICATE_FILE');
  });

  it('enforces per-file and total queue size limits', async () => {
    const hugeFake = {
      name: 'huge.pdf',
      size: MAX_FILE_SIZE_BYTES + 1,
      lastModified: 1,
      type: 'application/pdf',
    } as File;
    const perFileResult = await validatePdfFile(hugeFake, [], 0);
    expect(perFileResult.valid).toBe(false);
    if (!perFileResult.valid) expect(perFileResult.code).toBe('FILE_TOO_LARGE');

    const smallFile = await createSamplePdfFile('next.pdf', [{ width: 200, height: 200 }]);
    const totalLimitResult = await validatePdfFile(
      smallFile,
      [],
      MAX_TOTAL_SIZE_BYTES - smallFile.size + 1
    );
    expect(totalLimitResult.valid).toBe(false);
    if (!totalLimitResult.valid) expect(totalLimitResult.code).toBe('TOTAL_LIMIT_EXCEEDED');
  });
});

describe('pdfMerger', () => {
  it('throws PdfMergeError when merging with an empty queue', async () => {
    await expect(mergePdfFiles([])).rejects.toThrow(PdfMergeError);
  });

  it('merges multiple PDFs preserving exact order, dimensions, and rotation', async () => {
    const fileA = await createSamplePdfFile('a.pdf', [
      { width: 400, height: 600 },
      { width: 800, height: 500, rotate: 90 },
    ]);
    const fileB = await createSamplePdfFile('b.pdf', [{ width: 300, height: 300 }]);

    const queue: UploadedPdfFile[] = [
      { id: 'b', file: fileB, name: fileB.name, size: fileB.size, lastModified: 1, pageCount: 1 },
      { id: 'a', file: fileA, name: fileA.name, size: fileA.size, lastModified: 1, pageCount: 2 },
    ];

    const result = await mergePdfFiles(queue);
    let revoked = false;
    try {
      expect(result.documentCount).toBe(2);
      expect(result.pageCount).toBe(3);
      expect(result.defaultFilename).toBe('Merged_Document.pdf');
      expect(result.objectUrl.startsWith('blob:')).toBe(true);
      expect(result.size).toBeGreaterThan(0);

      const response = await fetch(result.objectUrl);
      expect(response.headers.get('content-type')).toBe('application/pdf');
      const mergedBytes = await response.arrayBuffer();
      const loaded = await PDFDocument.load(mergedBytes);
      expect(loaded.getPageCount()).toBe(3);

      const sizes = loaded.getPages().map((p) => ({
        w: Math.round(p.getSize().width),
        h: Math.round(p.getSize().height),
        angle: p.getRotation().angle,
      }));

      expect(sizes).toEqual([
        { w: 300, h: 300, angle: 0 },
        { w: 400, h: 600, angle: 0 },
        { w: 800, h: 500, angle: 90 },
      ]);
    } finally {
      URL.revokeObjectURL(result.objectUrl);
      revoked = true;
    }

    expect(revoked).toBe(true);
    await expect(fetch(result.objectUrl)).rejects.toThrow();
  });

  it('fails gracefully with PdfMergeError if an encrypted PDF reaches the merger', async () => {
    const encrypted = createEncryptedPdfFile('locked.pdf');
    const queue: UploadedPdfFile[] = [
      {
        id: 'enc',
        file: encrypted,
        name: encrypted.name,
        size: encrypted.size,
        lastModified: 1,
        pageCount: 1,
      },
    ];
    await expect(mergePdfFiles(queue)).rejects.toThrow(/encrypted/i);
  });
});
