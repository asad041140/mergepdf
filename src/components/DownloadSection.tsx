import { useEffect, useState } from 'react';
import { CheckCircle2, Download, FileCheck2, RotateCcw } from 'lucide-react';
import type { MergedPdfResult } from '../types/pdf';
import { formatFileSize, formatPageCount, sanitizeOutputFilename } from '../utils/formatters';

interface DownloadSectionProps {
  result: MergedPdfResult;
  onReset: () => void;
}

export function DownloadSection({ result, onReset }: DownloadSectionProps) {
  const [filename, setFilename] = useState<string>(result.defaultFilename);

  useEffect(() => {
    setFilename(result.defaultFilename);
  }, [result]);

  const sanitizedName = sanitizeOutputFilename(filename, result.defaultFilename);

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = result.objectUrl;
    link.download = sanitizedName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section
      aria-label="Merged PDF download ready"
      className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 sm:p-6 dark:border-emerald-900/60 dark:bg-emerald-950/25"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-900/70 dark:text-emerald-300">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900 sm:text-lg dark:text-white">
            Your merged PDF is ready
          </h3>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
            All pages were combined in the exact order shown above. Review the filename and download
            your document below.
          </p>
        </div>
      </div>

      {/* Summary Metrics Grid */}
      <dl className="mt-5 grid grid-cols-3 divide-x divide-emerald-200/80 border-y border-emerald-200/80 py-3.5 dark:divide-emerald-900/60 dark:border-emerald-900/60">
        <div className="pr-3">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Merged Documents
          </dt>
          <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
            {result.documentCount}
          </dd>
        </div>
        <div className="px-3">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Final Page Count</dt>
          <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatPageCount(result.pageCount)}
          </dd>
        </div>
        <div className="pl-3">
          <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">File Size</dt>
          <dd className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatFileSize(result.size)}
          </dd>
        </div>
      </dl>

      {/* Filename & Download Action */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="output-pdf-filename"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Output Filename
          </label>
          <div className="relative mt-1.5">
            <FileCheck2
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="output-pdf-filename"
              type="text"
              value={filename}
              onChange={(event) => setFilename(event.target.value)}
              placeholder="Merged_Document.pdf"
              className="h-11 w-full rounded-lg border border-slate-300 bg-white pr-3 pl-9 font-mono text-sm text-slate-900 transition-colors focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:border-indigo-400"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download PDF</span>
          </button>

          <button
            type="button"
            onClick={onReset}
            title="Clear current merge and start over"
            className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Start Over</span>
          </button>
        </div>
      </div>

      <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
        File will save as <span className="font-mono font-medium text-slate-700 dark:text-slate-300">{sanitizedName}</span>
      </p>
    </section>
  );
}
