# pdf-toc-outline-audit

Zero-dependency Node.js CLI to audit PDF /Outlines bookmark structures, outline item counts, /Dest targets, and /Page count before generating a printable Table of Contents.

Companion zero-upload web utility: [https://www.pdffields.com/add-table-of-contents-to-pdf](https://www.pdffields.com/add-table-of-contents-to-pdf)

## Requirements

- Node.js `>=18` (zero runtime dependencies)

## Usage

```bash
git clone https://github.com/pdffields/pdf-toc-outline-audit.git
node pdf-toc-outline-audit/cli.mjs <input-file>
```

## Run Tests

```bash
node --test pdf-toc-outline-audit/test.mjs
```

## License

MIT License (c) 2026 PDFFields. Support: ezra@pdffields.com
