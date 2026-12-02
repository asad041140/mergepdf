import { EncryptedPDFError, PDFDocument } from 'pdf-lib';
import type { PdfValidationResult, UploadedPdfFile } from '../types/pdf';
import { formatFileSize } from '../utils/formatters';

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB per file
export const MAX_TOTAL_SIZE_BYTES = 150 * 1024 * 1024; // 150 MB total queue limit

const PDF_SIGNATURE = '%PDF-';
const HEADER_SCAN_BYTES = 1024;

function hasPdfExtensionOrMime(file: File): boolean {
  const nameMatches = file.name.toLowerCase().endsWith('.pdf');
  const mimeMatches = file.type === 'application/pdf' || file.type === 'application/x-pdf';
  return nameMatches || mimeMatches;
}

async function hasPdfHeaderSignature(file: File): Promise<boolean> {
  const slice = file.slice(0, HEADER_SCAN_BYTES);
  const buffer = await slice.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let headerText = '';
  for (let i = 0; i < bytes.length; i++) {
    headerText += String.fromCharCode(bytes[i]);
  }
  return headerText.includes(PDF_SIGNATURE);
}

export function isDuplicatePdfFile(file: File, existingFiles: UploadedPdfFile[]): boolean {
  return existingFiles.some(
    (item) =>
      item.name === file.name &&
      item.size === file.size &&
      item.lastModified === file.lastModified
  );
}

export async function validatePdfFile(
  file: File,
  existingFiles: UploadedPdfFile[],
  pendingTotalBytes: number
): Promise<PdfValidationResult> {
  if (isDuplicatePdfFile(file, existingFiles)) {
    return {
      valid: false,
      code: 'DUPLICATE_FILE',
      reason: `"${file.name}" is already in your merge list and was skipped to avoid duplicates.`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      code: 'EMPTY_FILE',
      reason: `"${file.name}" is empty (0 bytes) and cannot be processed.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      code: 'FILE_TOO_LARGE',
      reason: `"${file.name}" (${formatFileSize(file.size)}) exceeds the ${formatFileSize(MAX_FILE_SIZE_BYTES)} per-file limit.`,
    };
  }

  if (pendingTotalBytes + file.size > MAX_TOTAL_SIZE_BYTES) {
    return {
      valid: false,
      code: 'TOTAL_LIMIT_EXCEEDED',
      reason: `Adding "${file.name}" exceeds the ${formatFileSize(MAX_TOTAL_SIZE_BYTES)} combined browser memory limit.`,
    };
  }

  if (!hasPdfExtensionOrMime(file)) {
    return {
      valid: false,
      code: 'INVALID_TYPE',
      reason: `"${file.name}" is not a supported PDF file. Please select .pdf documents only.`,
    };
  }

  try {
    const validSignature = await hasPdfHeaderSignature(file);
    if (!validSignature) {
      return {
        valid: false,
        code: 'INVALID_SIGNATURE',
        reason: `"${file.name}" does not contain a valid PDF header signature and may be misnamed or corrupted.`,
      };
    }

    // Trade-off: Parse and discard here rather than caching decoded PDFDocument instances
    // in memory, keeping idle RAM low for large queues before merge begins.
    const buffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(buffer, {
      ignoreEncryption: false,
    });

    const pageCount = pdfDoc.getPageCount();
    if (pageCount <= 0) {
      return {
        valid: false,
        code: 'EMPTY_PAGES',
        reason: `"${file.name}" has 0 pages and cannot be merged.`,
      };
    }

    return {
      valid: true,
      pageCount,
    };
  } catch (error) {
    if (
      error instanceof EncryptedPDFError ||
      (error instanceof Error && /encrypt|password/i.test(error.message))
    ) {
      return {
        valid: false,
        code: 'ENCRYPTED_PDF',
        reason: `"${file.name}" is password-protected or encrypted. Remove encryption before merging.`,
      };
    }

    if (error instanceof RangeError) {
      return {
        valid: false,
        code: 'MEMORY_ERROR',
        reason: `"${file.name}" is too large or complex for your browser memory to parse.`,
      };
    }

    return {
      valid: false,
      code: 'CORRUPTED_PDF',
      reason: `"${file.name}" appears to be corrupted or uses an unreadable PDF structure.`,
    };
  }
}
