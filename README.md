# pdf-toc-outline-audit

Zero-dependency Node.js CLI to audit ISO 32000-1 PDF `/Outlines` bookmark trees, clickable `/Link` and `/GoTo` Table of Contents destinations, `/PageLabels`, and `%%EOF` cleanliness.

## Usage

```bash
node cli.mjs report.pdf
node cli.mjs report.pdf --json
```

## Run Tests

```bash
npm test
```

## Browser Tool

Generate clickable visual Table of Contents pages and ISO `/Outlines` sidebar bookmarks locally in browser RAM (0 KB uploaded) at [PDFFields Add Table of Contents to PDF](https://www.pdffields.com/add-table-of-contents-to-pdf).

## License

MIT
