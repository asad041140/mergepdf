export interface UploadedPdfFile {
  id: string;
  file: File;
  name: string;
  size: number;
  lastModified: number;
  pageCount: number;
}

export interface PdfValidationSuccess {
  valid: true;
  pageCount: number;
}

export interface PdfValidationFailure {
  valid: false;
  reason: string;
  code:
    | 'EMPTY_FILE'
    | 'INVALID_TYPE'
    | 'INVALID_SIGNATURE'
    | 'FILE_TOO_LARGE'
    | 'TOTAL_LIMIT_EXCEEDED'
    | 'DUPLICATE_FILE'
    | 'ENCRYPTED_PDF'
    | 'EMPTY_PAGES'
    | 'CORRUPTED_PDF'
    | 'MEMORY_ERROR';
}

export type PdfValidationResult = PdfValidationSuccess | PdfValidationFailure;

export interface MergeProgress {
  currentFileIndex: number;
  totalFiles: number;
  currentFileName: string;
  percentage: number;
  stage: 'reading' | 'merging' | 'saving';
}

export interface MergedPdfResult {
  objectUrl: string;
  size: number;
  pageCount: number;
  documentCount: number;
  defaultFilename: string;
  createdAt: number;
}

export type NotificationType = 'error' | 'warning' | 'success' | 'info';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
}

export type ThemeMode = 'light' | 'dark';
