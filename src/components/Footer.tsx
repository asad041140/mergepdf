interface FooterProps {
  onReset: () => void;
  isBusy?: boolean;
}

export function Footer({ onReset, isBusy = false }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-50 py-8 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-display font-semibold text-slate-900 dark:text-white">
            MergePDF
          </span>
          <span aria-hidden="true">·</span>
          <span>Browser-based PDF merging</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5">
          <a
            href="#home"
            className="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            Home
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            How It Works
          </a>
          <a
            href="#privacy"
            className="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            Privacy
          </a>
          <a
            href="#about"
            className="transition-colors hover:text-slate-900 dark:hover:text-white"
          >
            About
          </a>
          <button
            type="button"
            disabled={isBusy}
            onClick={onReset}
            className="cursor-pointer transition-colors hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:text-white"
          >
            Reset Workspace
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-500">
          © {currentYear} MergePDF. Runs locally in your browser.
        </p>
      </div>
    </footer>
  );
}
