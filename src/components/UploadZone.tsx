import { useRef, useState } from 'react';
import { FilePlus2, Loader2, Upload } from 'lucide-react';
import { MAX_FILE_SIZE_BYTES, MAX_TOTAL_SIZE_BYTES } from '../services/pdfValidator';
import { formatFileSize } from '../utils/formatters';

interface UploadZoneProps {
  hasFiles: boolean;
  isValidating: boolean;
  isMerging: boolean;
  onFilesSelected: (files: FileList | File[]) => void;
}

export function UploadZone({
  hasFiles,
  isValidating,
  isMerging,
  onFilesSelected,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const isDisabled = isValidating || isMerging;

  const triggerFilePicker = () => {
    if (isDisabled) return;
    inputRef.current?.click();
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      onFilesSelected(event.target.files);
      event.target.value = '';
    }
  };

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDisabled) {
      setIsDraggingOver(true);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDisabled && !isDraggingOver) {
      setIsDraggingOver(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.currentTarget.contains(event.relatedTarget as Node)) {
      return;
    }
    setIsDraggingOver(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDraggingOver(false);
    if (isDisabled) return;
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      onFilesSelected(event.dataTransfer.files);
    }
  };

  return (
    <div
      onClick={triggerFilePicker}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition-all duration-150 ${
        hasFiles ? 'px-5 py-6 sm:px-6 sm:py-7' : 'px-6 py-12 sm:px-10 sm:py-14'
      } ${
        isDisabled ? 'cursor-not-allowed opacity-60' : ''
      } ${
        isDraggingOver
          ? 'border-indigo-600 bg-indigo-50/70 dark:border-indigo-400 dark:bg-indigo-950/30'
          : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-indigo-500/70 dark:hover:bg-slate-900/80'
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        multiple
        disabled={isDisabled}
        onChange={handleInputChange}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      />

      {!hasFiles ? (
        <>
          {/* Empty State Illustration */}
          <div className="mb-5 flex items-center justify-center">
            <svg
              viewBox="0 0 120 92"
              fill="none"
              className="h-22 w-28"
              aria-hidden="true"
            >
              <rect
                x="14"
                y="16"
                width="44"
                height="56"
                rx="6"
                className="fill-white stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600"
                strokeWidth="1.5"
              />
              <path
                d="M24 32H48M24 42H44M24 52H38"
                className="stroke-slate-300 dark:stroke-slate-600"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect
                x="62"
                y="16"
                width="44"
                height="56"
                rx="6"
                className="fill-white stroke-slate-300 dark:fill-slate-800 dark:stroke-slate-600"
                strokeWidth="1.5"
              />
              <path
                d="M72 32H96M72 42H92M72 52H86"
                className="stroke-slate-300 dark:stroke-slate-600"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect
                x="36"
                y="8"
                width="48"
                height="68"
                rx="7"
                className="fill-indigo-50 stroke-indigo-500 dark:fill-indigo-950/90 dark:stroke-indigo-400"
                strokeWidth="1.75"
              />
              <path
                d="M48 27H72M48 37H72M48 47H64"
                className="stroke-indigo-400 dark:stroke-indigo-300"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle
                cx="60"
                cy="66"
                r="13"
                className="fill-indigo-600 dark:fill-indigo-500"
              />
              <path
                d="M60 71V61M60 61L56 65M60 61L64 65"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <h2 className="font-display text-center text-lg font-semibold text-slate-900 sm:text-xl dark:text-white">
            {isDraggingOver ? 'Drop your PDF files here' : 'Drop PDF files here, or browse'}
          </h2>
          <p className="mt-1.5 max-w-md text-center text-sm text-slate-600 dark:text-slate-400">
            Select two or more documents to combine them into a single PDF in your chosen order.
          </p>

          <button
            type="button"
            disabled={isDisabled}
            onClick={(e) => {
              e.stopPropagation();
              triggerFilePicker();
            }}
            className="mt-5 inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 px-6 text-sm font-semibold text-white shadow-sm transition-colors duration-150 hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60 dark:bg-indigo-500 dark:hover:bg-indigo-600"
          >
            {isValidating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Validating PDFs…</span>
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>Upload PDF</span>
              </>
            )}
          </button>
        </>
      ) : (
        <div className="flex w-full flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3.5 text-center sm:text-left">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              {isValidating ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <FilePlus2 className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {isDraggingOver
                  ? 'Release to add PDF files'
                  : isValidating
                    ? 'Validating selected PDF files…'
                    : 'Add more PDF files'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Drag and drop here or click to select additional PDFs
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isDisabled}
            onClick={(e) => {
              e.stopPropagation();
              triggerFilePicker();
            }}
            className="inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-indigo-200 bg-white px-4 text-sm font-medium text-indigo-700 transition-colors duration-150 hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-60 sm:h-10 dark:border-indigo-800/70 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-950/60"
          >
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Add PDFs</span>
          </button>
        </div>
      )}

      <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
        Supported format: <span className="font-medium text-slate-700 dark:text-slate-300">.pdf</span>{' '}
        <span aria-hidden="true">·</span> Max{' '}
        <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
          {formatFileSize(MAX_FILE_SIZE_BYTES)}
        </span>{' '}
        per file <span aria-hidden="true">·</span>{' '}
        <span className="font-mono tabular-nums font-medium text-slate-700 dark:text-slate-300">
          {formatFileSize(MAX_TOTAL_SIZE_BYTES)}
        </span>{' '}
        total queue limit
      </p>
    </div>
  );
}
