import { EyeOff, HardDrive, Lock, ShieldCheck } from 'lucide-react';

const PRIVACY_PRINCIPLES = [
  {
    title: '100% Client-Side Processing',
    description:
      'All PDF parsing, page copying, and document assembly run locally inside your browser tab using Web standards and pdf-lib.',
    icon: HardDrive,
  },
  {
    title: 'Zero Server Uploads',
    description:
      'Your documents never leave your device. No files are transmitted to remote servers, cloud buckets, or external APIs.',
    icon: EyeOff,
  },
  {
    title: 'Ephemeral Memory Only',
    description:
      'Files are held temporarily in browser memory while you work. Temporary download URLs are revoked automatically when cleared or reset.',
    icon: ShieldCheck,
  },
  {
    title: 'Respects Document Encryption',
    description:
      'MergePDF validates PDF signatures before processing and never attempts to bypass password protection or document encryption.',
    icon: Lock,
  },
];

export function PrivacySection() {
  return (
    <section
      id="privacy"
      className="border-t border-slate-200 bg-white py-14 sm:py-16 dark:border-slate-800 dark:bg-slate-900/40"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div id="about" className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Privacy &amp; Security by Architecture
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Many online PDF utilities upload your contracts, tax forms, or personal records to
              remote servers before merging them. MergePDF eliminates that risk entirely by moving
              the PDF engine into your browser.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Built as a lightweight, self-contained web application with React, TypeScript, and
              pdf-lib, MergePDF runs without accounts, tracking cookies, or backend storage.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
            {PRIVACY_PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/70 dark:text-blue-400">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display mt-3.5 text-base font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
