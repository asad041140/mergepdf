import { describe, expect, it } from 'vitest';
import { formatFileSize, formatPageCount, sanitizeOutputFilename } from '../formatters';

describe('formatters', () => {
  it('formats byte sizes cleanly', () => {
    expect(formatFileSize(0)).toBe('0 B');
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(10 * 1024 * 1024)).toBe('10 MB');
  });

  it('formats singular and plural page counts', () => {
    expect(formatPageCount(1)).toBe('1 page');
    expect(formatPageCount(4)).toBe('4 pages');
  });

  it('sanitizes output filenames and enforces .pdf extension', () => {
    expect(sanitizeOutputFilename('')).toBe('Merged_Document.pdf');
    expect(sanitizeOutputFilename('   ')).toBe('Merged_Document.pdf');
    expect(sanitizeOutputFilename('  report  ')).toBe('report.pdf');
    expect(sanitizeOutputFilename('summary.PDF')).toBe('summary.PDF');
    expect(sanitizeOutputFilename('my.report.v2')).toBe('my.report.v2.pdf');
    expect(sanitizeOutputFilename('q1/q2:report*final')).toBe('q1_q2_report_final.pdf');
  });

  it('rejects dot-only filenames and trims leading/trailing dots on stems', () => {
    expect(sanitizeOutputFilename('.pdf')).toBe('Merged_Document.pdf');
    expect(sanitizeOutputFilename('..pdf')).toBe('Merged_Document.pdf');
    expect(sanitizeOutputFilename('...')).toBe('Merged_Document.pdf');
    expect(sanitizeOutputFilename('. . .')).toBe('Merged_Document.pdf');
    expect(sanitizeOutputFilename('   .pdf   ')).toBe('Merged_Document.pdf');
    expect(sanitizeOutputFilename('.hidden')).toBe('hidden.pdf');
    expect(sanitizeOutputFilename('.hidden.pdf')).toBe('hidden.pdf');
    expect(sanitizeOutputFilename('report..pdf')).toBe('report.pdf');
  });
});
