# MergePDF

A fast, private, browser-based PDF merger built with React, TypeScript, Vite, Tailwind CSS, and `pdf-lib`. Combine multiple PDF documents into a single file directly on your device without uploading files to any server.

## Main Features

- **100% Client-Side PDF Merging**: Validates, parses, and merges PDF documents entirely in browser memory using `pdf-lib`.
- **PDF Validation & Error Handling**: Checks file extensions/MIME types, `%PDF-` header signatures, page counts, encrypted/password-protected documents, corrupted files, and duplicates before queuing.
- **Flexible Queue Ordering**: Reorder queued documents via drag-and-drop on desktop or accessible Move Up / Move Down buttons on desktop and mobile.
- **Custom Output Filename**: Rename the merged PDF before downloading, with safe filename sanitization and automatic `.pdf` extension handling.
- **Live Progress & Clean Object URL Lifecycle**: Displays stage-by-stage merge progress and revokes generated Blob URLs automatically when results are cleared, replaced, or unmounted.
- **Light & Dark Theme**: Includes persistent light/dark mode toggle with reduced-motion support and responsive layouts across desktop, tablet, and mobile viewports.

## Technology Stack

- **UI Framework**: React 19 + TypeScript 7 (strict mode)
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **PDF Processing**: `pdf-lib`
- **Icons**: `lucide-react`
- **Testing**: Vitest 5

## Installation

Requires **Node.js 20.11+** (or Node 22+) and `npm` (or `bun`).

```bash
npm install
```

## Available Commands

### Development Server

Starts the local Vite development server on port `3000`:

```bash
npm run dev
```

### Type Checking

Runs strict TypeScript type checks (`tsc --noEmit`):

```bash
npm run lint
```

### Production Build & Preview

Builds the static bundle into `dist/` and previews it locally:

```bash
npm run build
npm run preview
```

### Automated Tests

Runs the Vitest unit and integration test suite covering filename sanitization, formatting utilities, PDF validation, and `pdf-lib` merging:

```bash
npm test
```

## Privacy & Local Processing

All PDF file reading, validation, page copying, and document assembly occur locally inside your browser using the Web File API (`arrayBuffer`) and `pdf-lib`:

- **No backend or upload endpoints**: PDF file bytes never leave your device.
- **No external PDF processing APIs**: No API keys, accounts, or server storage are required.
- **Temporary in-memory Blob URLs**: Merged output downloads via an in-memory `blob:` URL that is revoked when cleared, reset, or closed.

*(Note: External Google Fonts stylesheets are loaded in `index.html` for UI typography; no document data is ever transmitted.)*

## Browser Memory & Platform Limitations

- **File & Queue Size Limits**: Individual files are capped at **50 MB**, and the combined upload queue is capped at **150 MB** (`src/services/pdfValidator.ts`) to prevent browser tab out-of-memory crashes when parsing and copying PDF buffers in JavaScript.
- **Encrypted PDFs**: Password-protected or encrypted PDFs cannot be decrypted in-browser and are rejected during validation with an explanatory message.
- **Mobile Drag-and-Drop**: HTML5 drag-and-drop (`draggable`) is not supported uniformly across mobile touch browsers (such as iOS Safari and Android Chrome). Use the **Move Up** and **Move Down** buttons on each queued file card for reliable keyboard and touch reordering on all devices.

## Deploying to Vercel (Standalone)

MergePDF compiles to a pure static site (`dist/`), requiring no serverless functions or environment variables:

1. Push this repository to GitHub (if migrating out of an AI Studio workspace, `metadata.json` is an optional AI Studio manifest and can be safely removed).
2. Import the repository in [Vercel](https://vercel.com/).
3. Vercel automatically detects Vite, or configure:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Deploy with no environment variables required.
