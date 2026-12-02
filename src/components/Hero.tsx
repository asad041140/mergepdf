import { ShieldCheck } from 'lucide-react';

export function Hero() {
  return (
    <section id="home" className="pt-10 pb-6 sm:pt-14 sm:pb-8">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="font-display text-balance text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl dark:text-white">
          Merge Your PDFs in Seconds
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
          Combine multiple PDF documents into one organized file. Fast, simple, secure, and
          completely free.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Processed locally in your browser</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>PDF files only</span>
          <span aria-hidden="true">·</span>
          <span>No uploads to any server</span>
        </div>
      </div>
    </section>
  );
}
