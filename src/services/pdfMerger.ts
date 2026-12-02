import { EncryptedPDFError, PDFDocument } from 'pdf-lib';
import type { MergeProgress, MergedPdfResult, UploadedPdfFile } from '../types/pdf';

export class PdfMergeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PdfMergeError';
  }
}

export async function mergePdfFiles(
  files: UploadedPdfFile[],
  onProgress?: (progress: MergeProgress) => void
): Promise<MergedPdfResult> {
  if (files.length === 0) {
    throw new PdfMergeError('Please upload at least one PDF document before merging.');
  }

  const mergedPdf = await PDFDocument.create();
  let expectedTotalPages = 0;

  for (let index = 0; index < files.length; index++) {
    const currentItem = files[index];

    onProgress?.({
      currentFileIndex: index,
      totalFiles: files.length,
      currentFileName: currentItem.name,
      percentage: Math.max(5, Math.round((index / files.length) * 85)),
      stage: 'reading',
    });

    // Yield briefly to keep UI responsive on large batches
    await new Promise<void>((resolve) => setTimeout(resolve, 16));

    let bytes: ArrayBuffer;
    try {
      bytes = await currentItem.file.arrayBuffer();
    } catch {
      throw new PdfMergeError(
        `Could not read "${currentItem.name}" from browser memory. Please remove and re-upload it.`
      );
    }

    let sourcePdf: PDFDocument;
    try {
      sourcePdf = await PDFDocument.load(bytes, {
        ignoreEncryption: false,
      });
    } catch (error) {
      if (
        error instanceof EncryptedPDFError ||
        (error instanceof Error && /encrypt|password/i.test(error.message))
      ) {
        throw new PdfMergeError(
          `"${currentItem.name}" is password-protected or encrypted and cannot be merged.`
        );
      }
      if (error instanceof RangeError) {
        throw new PdfMergeError(
          `Browser memory limit reached while loading "${currentItem.name}". Try merging fewer or smaller files.`
        );
      }
      throw new PdfMergeError(
        `Failed to parse "${currentItem.name}". The file may be corrupted or damaged.`
      );
    }

    const pageIndices = sourcePdf.getPageIndices();
    if (pageIndices.length === 0) {
      throw new PdfMergeError(`"${currentItem.name}" has no pages to merge.`);
    }

    onProgress?.({
      currentFileIndex: index,
      totalFiles: files.length,
      currentFileName: currentItem.name,
      percentage: Math.min(88, Math.round(((index + 0.5) / files.length) * 85)),
      stage: 'merging',
    });

    try {
      const copiedPages = await mergedPdf.copyPages(sourcePdf, pageIndices);
      for (const page of copiedPages) {
        mergedPdf.addPage(page);
      }
      expectedTotalPages += copiedPages.length;
    } catch (error) {
      if (error instanceof RangeError) {
        throw new PdfMergeError(
          `Browser memory limit reached while copying pages from "${currentItem.name}".`
        );
      }
      throw new PdfMergeError(
        `Could not copy pages from "${currentItem.name}". Some internal PDF objects may be malformed.`
      );
    }
  }

  onProgress?.({
    currentFileIndex: files.length,
    totalFiles: files.length,
    currentFileName: 'Generating merged PDF…',
    percentage: 94,
    stage: 'saving',
  });

  let mergedBytes: Uint8Array;
  try {
    mergedBytes = await mergedPdf.save();
  } catch (error) {
    if (error instanceof RangeError) {
      throw new PdfMergeError(
        'The combined PDF exceeds available browser memory. Try splitting into smaller batches.'
      );
    }
    throw new PdfMergeError('Failed to serialize the merged PDF document. Please try again.');
  }

  const finalPageCount = mergedPdf.getPageCount();
  if (finalPageCount === 0 || finalPageCount !== expectedTotalPages) {
    throw new PdfMergeError('Output verification failed: merged page count did not match.');
  }

  const blob = new Blob([mergedBytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' });
  const objectUrl = URL.createObjectURL(blob);

  onProgress?.({
    currentFileIndex: files.length,
    totalFiles: files.length,
    currentFileName: 'Complete',
    percentage: 100,
    stage: 'saving',
  });

  return {
    objectUrl,
    size: blob.size,
    pageCount: finalPageCount,
    documentCount: files.length,
    defaultFilename: 'Merged_Document.pdf',
    createdAt: Date.now(),
  };
}
