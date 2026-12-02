import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { UploadedPdfFile } from '../types/pdf';
import { formatFileSize, formatPageCount } from '../utils/formatters';
import { FileItem } from './FileItem';

interface FileListProps {
  files: UploadedPdfFile[];
  isMerging: boolean;
  isValidating: boolean;
  onReorder: (fromIndex: number, toIndex: number) => void;
  onRemove: (id: string) => void;
  onClearAll: () => void;
}

export function FileList({
  files,
  isMerging,
  isValidating,
  onReorder,
  onRemove,
  onClearAll,
}: FileListProps) {
  const isLocked = isMerging || isValidating;
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  if (files.length === 0) {
    return null;
  }

  const totalPages = files.reduce((sum, item) => sum + item.pageCount, 0);
  const totalBytes = files.reduce((sum, item) => sum + item.size, 0);

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      onReorder(index, index - 1);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < files.length - 1) {
      onReorder(index, index + 1);
    }
  };

  const handleDragStart = (index: number) => {
    setDragIndex(index);
    setDropTargetIndex(index);
  };

  const handleDragOver = (_event: React.DragEvent<HTMLLIElement>, index: number) => {
    if (dragIndex !== null && dropTargetIndex !== index) {
      setDropTargetIndex(index);
    }
  };

  const handleDrop = (targetIndex: number) => {
    if (dragIndex !== null && dragIndex !== targetIndex) {
      onReorder(dragIndex, targetIndex);
    }
    setDragIndex(null);
    setDropTargetIndex(null);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDropTargetIndex(null);
  };

  return (
    <div className="mt-6">
      {/* Queue Summary Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm">
          <h3 className="font-display font-semibold text-slate-900 dark:text-white">
            Merge Queue
          </h3>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            |
          </span>
          <p className="text-xs text-slate-600 sm:text-sm dark:text-slate-300">
            <span className="font-mono font-semibold tabular-nums">{files.length}</span>{' '}
            {files.length === 1 ? 'document' : 'documents'}{' '}
            <span aria-hidden="true">·</span>{' '}
            <span className="font-mono font-semibold tabular-nums">
              {formatPageCount(totalPages)}
            </span>{' '}
            <span aria-hidden="true">·</span>{' '}
            <span className="font-mono tabular-nums">{formatFileSize(totalBytes)}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onClearAll}
          disabled={isLocked}
          title="Remove all uploaded files from the merge queue"
          className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 text-xs font-medium text-slate-600 transition-colors duration-150 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-40 sm:h-9 sm:px-3 sm:text-sm dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Clear All</span>
        </button>
      </div>

      {files.length > 1 && (
        <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
          Drag items or use the arrow buttons to set the exact page order for the final PDF.
        </p>
      )}

      {/* File List */}
      <ul aria-label="Uploaded PDF files in merge order" className="mt-3 space-y-2">
        {files.map((item, index) => (
          <FileItem
            key={item.id}
            item={item}
            index={index}
            totalCount={files.length}
            isMerging={isMerging}
            isValidating={isValidating}
            isDragging={dragIndex === index}
            isDropTarget={dropTargetIndex === index && dragIndex !== index}
            onMoveUp={handleMoveUp}
            onMoveDown={handleMoveDown}
            onRemove={onRemove}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onDragEnd={handleDragEnd}
          />
        ))}
      </ul>
    </div>
  );
}
