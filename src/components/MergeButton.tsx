import { Layers, Loader2, RotateCcw } from 'lucide-react';
import type { MergeProgress } from '../types/pdf';

interface MergeButtonProps {
  fileCount: number;
  hasMergedResult: boolean;
  isMerging: boolean;
  isValidating: boolean;
  progress: MergeProgress | null;
  onMerge: () => void;
  onReset: () => void;
}

export function MergeButton({
  fileCount,
  hasMergedResult,
  isMerging,
  isValidating,
  progress,
  onMerge,
  onReset,
}: MergeButtonProps) {
  const showReset = fileCount > 0 || hasMergedResult;

  return (
    <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
      {/* Progress Indicator during Merge */}
      {isMerging && progress && (
        <div
          role="status"
          aria-live="polite"
          className="mb-4 rounded-lg border border-indigo-200 bg-indigo-50/70 px-4 py-3 dark:border-indigo-900/60 dark:bg-indigo-950/40"
        >
          <div className="flex items-center justify-between gap-3 text-xs font-medium text-indigo-900 sm:text-sm dark:text-indigo-200">
            <span className="truncate">
              {progress.stage === 'saving'
                ? progress.currentFileName
                : `Processing ${progress.currentFileIndex + 1} of ${progress.totalFiles}: ${progress.currentFileName}`}
            </span>
            <span className="shrink-0 font-mono tabular-nums">{progress.percentage}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-indigo-200/80 dark:bg-indigo-900/70">
            <div
              className="h-full rounded-full bg-indigo-600 transition-transform duration-200 dark:bg-indigo-400"
              style={{
                transform: `scaleX(${Math.max(0.04, progress.percentage / 100)})`,
                transformOrigin: 'left',
              }}
            />
          </div>
        </div>
      )}

      <div className="flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        {showReset ? (
          <button
            type="button"
            onClick={onReset}
            disabled={isMerging || isValidating}
            title="Clear all files, results, and reset the workspace"
            className="inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset App</span>
          </button>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Upload at least one PDF document to begin.
          </p>
        )}

        <button
          type="button"
          onClick={onMerge}
          disabled={isMerging || isValidating}
          title={
            fileCount === 0
              ? 'Upload PDF files first to merge'
              : `Combine ${fileCount} ${fileCount === 1 ? 'PDF' : 'PDFs'} into one document`
          }
          className={`inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-6 text-sm font-semibold shadow-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60 ${
            fileCount > 0
              ? 'bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600'
              : 'bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          {isMerging ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Merging PDFs…</span>
            </>
          ) : (
            <>
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>
                {fileCount > 1
                  ? `Merge ${fileCount} PDFs`
                  : fileCount === 1
                    ? 'Merge PDF'
                    : 'Merge PDFs'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
