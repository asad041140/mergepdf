import { useCallback, useEffect, useRef, useState } from 'react';
import { DownloadSection } from './components/DownloadSection';
import { FileList } from './components/FileList';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HowItWorks } from './components/HowItWorks';
import { MergeButton } from './components/MergeButton';
import { NotificationBanner } from './components/NotificationBanner';
import { PrivacySection } from './components/PrivacySection';
import { UploadZone } from './components/UploadZone';
import { mergePdfFiles, PdfMergeError } from './services/pdfMerger';
import { validatePdfFile } from './services/pdfValidator';
import type {
  AppNotification,
  MergeProgress,
  MergedPdfResult,
  NotificationType,
  ThemeMode,
  UploadedPdfFile,
} from './types/pdf';
import { generateFileId } from './utils/formatters';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem('mergepdf-theme');
    if (stored === 'light' || stored === 'dark') return stored;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [files, setFiles] = useState<UploadedPdfFile[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [mergeProgress, setMergeProgress] = useState<MergeProgress | null>(null);
  const [mergedResult, setMergedResult] = useState<MergedPdfResult | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const activeObjectUrlRef = useRef<string | null>(null);
  const filesRef = useRef<UploadedPdfFile[]>(files);
  const isValidatingRef = useRef<boolean>(false);
  const isMergingRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('mergepdf-theme', theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const revokeActiveResultUrl = useCallback(() => {
    const currentUrl = activeObjectUrlRef.current;
    if (currentUrl) {
      activeObjectUrlRef.current = null;
      URL.revokeObjectURL(currentUrl);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      revokeActiveResultUrl();
    };
  }, [revokeActiveResultUrl]);

  useEffect(() => {
    const isFileDragEvent = (event: DragEvent): boolean => {
      const types = event.dataTransfer?.types;
      return Boolean(types && Array.from(types).includes('Files'));
    };

    const handleWindowDragOver = (event: DragEvent) => {
      if (isFileDragEvent(event)) {
        event.preventDefault();
        if (event.dataTransfer) {
          event.dataTransfer.dropEffect = 'none';
        }
      }
    };

    const handleWindowDrop = (event: DragEvent) => {
      if (isFileDragEvent(event)) {
        event.preventDefault();
      }
    };

    window.addEventListener('dragover', handleWindowDragOver);
    window.addEventListener('drop', handleWindowDrop);

    return () => {
      window.removeEventListener('dragover', handleWindowDragOver);
      window.removeEventListener('drop', handleWindowDrop);
    };
  }, []);

  const pushNotification = useCallback(
    (type: NotificationType, title: string, message: string) => {
      const notification: AppNotification = {
        id: generateFileId(),
        type,
        title,
        message,
      };
      setNotifications((prev) => [...prev, notification]);
    },
    []
  );

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearMergedResult = useCallback(() => {
    revokeActiveResultUrl();
    setMergedResult(null);
  }, [revokeActiveResultUrl]);

  const handleFilesSelected = useCallback(
    async (selected: FileList | File[]) => {
      if (isValidatingRef.current || isMergingRef.current) return;

      const incomingFiles = Array.from(selected);
      if (incomingFiles.length === 0) return;

      isValidatingRef.current = true;
      setIsValidating(true);
      setNotifications((prev) =>
        prev.filter((item) => item.type !== 'error' && item.type !== 'warning')
      );

      try {
        const acceptedFiles: UploadedPdfFile[] = [];
        const rejectedErrors: Array<{ title: string; reason: string }> = [];
        const skippedDuplicates: Array<{ name: string; reason: string }> = [];

        let runningFiles = [...filesRef.current];
        let runningTotalBytes = runningFiles.reduce((sum, item) => sum + item.size, 0);

        const titleMap = {
          DUPLICATE_FILE: 'Duplicate File Skipped',
          EMPTY_FILE: 'Empty File Rejected',
          INVALID_TYPE: 'Unsupported File Format',
          INVALID_SIGNATURE: 'Invalid PDF Document',
          FILE_TOO_LARGE: 'File Size Limit Exceeded',
          TOTAL_LIMIT_EXCEEDED: 'Queue Size Limit Reached',
          ENCRYPTED_PDF: 'Encrypted PDF Not Supported',
          EMPTY_PAGES: 'Empty PDF Document',
          CORRUPTED_PDF: 'Corrupted PDF File',
          MEMORY_ERROR: 'Browser Memory Limit',
        } as const;

        for (const file of incomingFiles) {
          const result = await validatePdfFile(file, runningFiles, runningTotalBytes);
          if (!isMountedRef.current) return;

          if (result.valid) {
            const uploadedItem: UploadedPdfFile = {
              id: generateFileId(),
              file,
              name: file.name,
              size: file.size,
              lastModified: file.lastModified,
              pageCount: result.pageCount,
            };
            acceptedFiles.push(uploadedItem);
            runningFiles = [...runningFiles, uploadedItem];
            runningTotalBytes += file.size;
          } else if (result.code === 'DUPLICATE_FILE') {
            skippedDuplicates.push({ name: file.name, reason: result.reason });
          } else {
            rejectedErrors.push({
              title: titleMap[result.code],
              reason: result.reason,
            });
          }
        }

        if (!isMountedRef.current) return;

        if (acceptedFiles.length > 0) {
          clearMergedResult();
          const nextFiles = [...filesRef.current, ...acceptedFiles];
          filesRef.current = nextFiles;
          setFiles(nextFiles);
        }

        if (rejectedErrors.length === 1) {
          pushNotification('error', rejectedErrors[0].title, rejectedErrors[0].reason);
        } else if (rejectedErrors.length > 1) {
          const summaryLines = rejectedErrors.map((err) => `• ${err.reason}`).join('\n');
          pushNotification(
            'error',
            `${rejectedErrors.length} Files Could Not Be Added`,
            summaryLines
          );
        }

        if (skippedDuplicates.length === 1) {
          pushNotification(
            'warning',
            'Duplicate File Skipped',
            skippedDuplicates[0].reason
          );
        } else if (skippedDuplicates.length > 1) {
          pushNotification(
            'warning',
            `${skippedDuplicates.length} Duplicate Files Skipped`,
            `Skipped files already in your merge queue: ${skippedDuplicates.map((d) => `"${d.name}"`).join(', ')}.`
          );
        }
      } finally {
        isValidatingRef.current = false;
        if (isMountedRef.current) {
          setIsValidating(false);
        }
      }
    },
    [clearMergedResult, pushNotification]
  );

  const handleReorder = useCallback(
    (fromIndex: number, toIndex: number) => {
      if (isValidatingRef.current || isMergingRef.current || fromIndex === toIndex) return;
      const currentFiles = filesRef.current;
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= currentFiles.length ||
        toIndex >= currentFiles.length
      ) {
        return;
      }
      clearMergedResult();
      const updated = [...currentFiles];
      const [movedItem] = updated.splice(fromIndex, 1);
      updated.splice(toIndex, 0, movedItem);
      filesRef.current = updated;
      setFiles(updated);
    },
    [clearMergedResult]
  );

  const handleRemoveFile = useCallback(
    (id: string) => {
      if (isValidatingRef.current || isMergingRef.current) return;
      const next = filesRef.current.filter((item) => item.id !== id);
      if (next.length === filesRef.current.length) return;
      clearMergedResult();
      filesRef.current = next;
      setFiles(next);
    },
    [clearMergedResult]
  );

  const handleClearAll = useCallback(() => {
    if (isValidatingRef.current || isMergingRef.current) return;
    clearMergedResult();
    filesRef.current = [];
    setFiles([]);
    setNotifications([]);
  }, [clearMergedResult]);

  const handleReset = useCallback(() => {
    if (isValidatingRef.current || isMergingRef.current) return;
    clearMergedResult();
    filesRef.current = [];
    setFiles([]);
    setMergeProgress(null);
    setNotifications([]);
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }, [clearMergedResult]);

  const handleMerge = useCallback(async () => {
    if (isValidatingRef.current || isMergingRef.current) return;

    const currentFiles = filesRef.current;
    if (currentFiles.length === 0) {
      pushNotification(
        'error',
        'No PDF Uploaded',
        'Please upload at least one valid PDF document before clicking Merge.'
      );
      return;
    }

    setNotifications([]);
    clearMergedResult();
    isMergingRef.current = true;
    setIsMerging(true);
    setMergeProgress({
      currentFileIndex: 0,
      totalFiles: currentFiles.length,
      currentFileName: currentFiles[0].name,
      percentage: 4,
      stage: 'reading',
    });

    try {
      const result = await mergePdfFiles(currentFiles, (progress) => {
        if (isMountedRef.current) {
          setMergeProgress(progress);
        }
      });

      if (!isMountedRef.current) {
        URL.revokeObjectURL(result.objectUrl);
        return;
      }

      revokeActiveResultUrl();
      activeObjectUrlRef.current = result.objectUrl;
      setMergedResult(result);
      pushNotification(
        'success',
        'PDFs Merged Successfully',
        `Combined ${result.documentCount} ${result.documentCount === 1 ? 'document' : 'documents'} into ${result.pageCount} ${result.pageCount === 1 ? 'page' : 'pages'}.`
      );
    } catch (error) {
      if (!isMountedRef.current) return;
      const message =
        error instanceof PdfMergeError
          ? error.message
          : 'An unexpected error occurred while merging your PDF documents. Please verify the files and try again.';
      pushNotification('error', 'Merge Failed', message);
    } finally {
      isMergingRef.current = false;
      if (isMountedRef.current) {
        setIsMerging(false);
        setMergeProgress(null);
      }
    }
  }, [clearMergedResult, pushNotification, revokeActiveResultUrl]);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header theme={theme} onToggleTheme={handleToggleTheme} />

      <main className="flex-1">
        <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
          <Hero />

          {/* Main PDF Merger Workspace Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 dark:border-slate-800 dark:bg-slate-900">
            {notifications.length > 0 && (
              <div className="mb-5">
                <NotificationBanner
                  notifications={notifications}
                  onDismiss={dismissNotification}
                />
              </div>
            )}

            <UploadZone
              hasFiles={files.length > 0}
              isValidating={isValidating}
              isMerging={isMerging}
              onFilesSelected={handleFilesSelected}
            />

            <FileList
              files={files}
              isMerging={isMerging}
              isValidating={isValidating}
              onReorder={handleReorder}
              onRemove={handleRemoveFile}
              onClearAll={handleClearAll}
            />

            <MergeButton
              fileCount={files.length}
              hasMergedResult={mergedResult !== null}
              isMerging={isMerging}
              isValidating={isValidating}
              progress={mergeProgress}
              onMerge={handleMerge}
              onReset={handleReset}
            />

            {mergedResult && <DownloadSection result={mergedResult} onReset={handleReset} />}
          </div>
        </div>

        <HowItWorks />
        <PrivacySection />
      </main>

      <Footer onReset={handleReset} isBusy={isValidating || isMerging} />
    </div>
  );
}
