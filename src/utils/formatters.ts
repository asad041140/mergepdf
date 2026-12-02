export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exponent);
  return `${value >= 10 || exponent === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exponent]}`;
}

export function formatPageCount(count: number): string {
  return `${count} ${count === 1 ? 'page' : 'pages'}`;
}

export function sanitizeOutputFilename(rawName: string, fallback = 'Merged_Document.pdf'): string {
  const trimmed = rawName.trim().replace(/[<>:"/\\|?*\x00-\x1F]/g, '_');
  if (!trimmed) return fallback;

  const hasPdfExt = trimmed.toLowerCase().endsWith('.pdf');
  const rawStem = hasPdfExt ? trimmed.slice(0, -4) : trimmed;
  const cleanedStem = rawStem.replace(/^[.\s]+|[.\s]+$/g, '');

  if (!cleanedStem || cleanedStem.replace(/[.\s]/g, '') === '') {
    return fallback;
  }

  const ext = hasPdfExt ? trimmed.slice(-4) : '.pdf';
  return `${cleanedStem}${ext}`;
}

export function generateFileId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `pdf_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
