import { ArrowDown, ArrowUp, FileText, GripVertical, Trash2 } from 'lucide-react';
import type { UploadedPdfFile } from '../types/pdf';
import { formatFileSize, formatPageCount } from '../utils/formatters';

interface FileItemProps {
  item: UploadedPdfFile;
  index: number;
  totalCount: number;
  isMerging: boolean;
  isValidating: boolean;
  isDragging: boolean;
  isDropTarget: boolean;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (id: string) => void;
  onDragStart: (index: number) => void;
  onDragOver: (event: React.DragEvent<HTMLLIElement>, index: number) => void;
  onDrop: (index: number) => void;
  onDragEnd: () => void;
}

export function FileItem({
  item,
  index,
  totalCount,
  isMerging,
  isValidating,
  isDragging,
  isDropTarget,
  onMoveUp,
  onMoveDown,
  onRemove,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: FileItemProps) {
  const isLocked = isMerging || isValidating;
  const isFirst = index === 0;
  const isLast = index === totalCount - 1;
  const formattedOrder = String(index + 1).padStart(2, '0');

  return (
    <li
      draggable={!isLocked && totalCount > 1}
      onDragStart={(event) => {
        if (isLocked || totalCount <= 1) return;
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', item.id);
        onDragStart(index);
      }}
      onDragOver={(event) => {
        if (isLocked || totalCount <= 1) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        onDragOver(event, index);
      }}
      onDrop={(event) => {
        if (isLocked || totalCount <= 1) return;
        event.preventDefault();
        onDrop(index);
      }}
      onDragEnd={onDragEnd}
      className={`group flex items-center justify-between gap-3 rounded-lg border px-3 py-2.5 transition-all duration-150 sm:px-4 sm:py-3 ${
        isDragging
          ? 'border-indigo-400 bg-indigo-50/50 opacity-60 dark:border-indigo-500 dark:bg-indigo-950/30'
          : isDropTarget
            ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600/30 dark:border-indigo-400 dark:bg-indigo-950/50'
            : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3.5">
        {/* Drag Handle */}
        <span
          title={totalCount > 1 ? 'Drag to reorder' : 'Add more files to reorder'}
          aria-hidden="true"
          className={`hidden shrink-0 items-center justify-center text-slate-400 sm:inline-flex ${
            totalCount > 1 && !isLocked
              ? 'cursor-grab group-hover:text-slate-600 active:cursor-grabbing dark:group-hover:text-slate-300'
              : 'opacity-40'
          }`}
        >
          <GripVertical className="h-4.5 w-4.5" />
        </span>

        {/* Order Index */}
        <span className="w-6 shrink-0 font-mono text-xs font-semibold tabular-nums text-slate-400 dark:text-slate-500">
          {formattedOrder}
        </span>

        {/* PDF Icon */}
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
          <FileText className="h-4.5 w-4.5" aria-hidden="true" />
        </div>

        {/* File Details */}
        <div className="min-w-0 flex-1">
          <p
            title={item.name}
            className="truncate text-sm font-medium text-slate-900 dark:text-slate-100"
          >
            {item.name}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-mono tabular-nums">{formatFileSize(item.size)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{formatPageCount(item.pageCount)}</span>
          </p>
        </div>
      </div>

      {/* Reorder & Remove Controls */}
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={() => onMoveUp(index)}
          disabled={isFirst || isLocked}
          title={isFirst ? 'Already at top' : `Move ${item.name} up`}
          aria-label={`Move ${item.name} up`}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-35 sm:h-10 sm:w-10 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onMoveDown(index)}
          disabled={isLast || isLocked}
          title={isLast ? 'Already at bottom' : `Move ${item.name} down`}
          aria-label={`Move ${item.name} down`}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-35 sm:h-10 sm:w-10 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowDown className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onRemove(item.id)}
          disabled={isLocked}
          title={`Remove ${item.name}`}
          aria-label={`Remove ${item.name}`}
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-slate-500 transition-colors duration-150 hover:bg-red-50 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:opacity-35 sm:h-10 sm:w-10 dark:text-slate-400 dark:hover:bg-red-950/50 dark:hover:text-red-400"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
