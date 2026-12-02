import { ArrowUpDown, Download, Upload } from 'lucide-react';

const STEPS = [
  {
    number: '01',
    title: 'Upload Your PDFs',
    description:
      'Select multiple PDF documents or drag and drop them into the upload zone. Every file is verified for valid PDF structure and page count immediately.',
    icon: Upload,
  },
  {
    number: '02',
    title: 'Arrange the Order',
    description:
      'Drag files into place or use the Move Up and Move Down controls. The final document preserves every page dimension, orientation, and internal order.',
    icon: ArrowUpDown,
  },
  {
    number: '03',
    title: 'Merge & Download',
    description:
      'Click Merge PDFs to assemble your combined file directly in browser memory, customize the output filename, and download immediately.',
    icon: Download,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-t border-slate-200 py-14 sm:py-16 dark:border-slate-800"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            How It Works
          </h2>
          <p className="mt-2.5 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Three straightforward steps to combine reports, contracts, invoices, or study packets
            without uploading sensitive files to third-party servers.
          </p>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/80 dark:text-indigo-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums text-slate-400 dark:text-slate-500">
                    {step.number}
                  </span>
                </div>
                <h3 className="font-display mt-5 text-lg font-semibold text-slate-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
