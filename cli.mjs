#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const MAX_BYTES = 50 * 1024 * 1024;

export function auditPdfToc(buf) {
  if (!Buffer.isBuffer(buf)) throw new TypeError("Expected Buffer");
  if (buf.length > MAX_BYTES) throw new Error("File exceeds 50 MB audit cap");
  const head = buf.subarray(0, 1024).toString("latin1");
  const pdfIdx = head.indexOf("%PDF-");
  if (pdfIdx === -1) throw new Error("Not a valid PDF file (missing %PDF- header)");

  const text = buf.toString("latin1");
  const pages = (text.match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
  const hasOutlines = /\/Outlines\s+\d+\s+\d+\s+R\b/.test(text) || /\/Type\s*\/Outlines\b/.test(text);
  const outlineItems = (text.match(/\/Title\s*(?:\([^)]*\)|<[0-9A-Fa-f\s]+>)/g) || []).length;
  const linkAnnots = (text.match(/\/Subtype\s*\/Link\b/g) || []).length;
  const goToActions = (text.match(/\/S\s*\/GoTo\b/g) || []).length;
  const destArrays = (text.match(/\/Dest\s*\[\s*\d+\s+\d+\s+R/g) || []).length;
  const hasPageLabels = /\/PageLabels\b/.test(text);
  const eofCount = (text.match(/%%EOF/g) || []).length;

  const warnings = [];
  if (!hasOutlines) warnings.push("Missing /Outlines bookmark root in PDF catalog");
  if (hasOutlines && outlineItems === 0) warnings.push("Catalog references /Outlines but no /Title entries were detected");
  if (pages >= 10 && linkAnnots === 0 && goToActions === 0) {
    warnings.push("Document has 10+ pages with zero clickable /Link or /GoTo Table of Contents anchors");
  }
  if (eofCount > 1) warnings.push(`Multiple %%EOF markers (${eofCount}) suggest incremental revisions`);

  return {
    pages,
    hasOutlines,
    outlineItems,
    linkAnnots,
    goToActions,
    destArrays,
    hasPageLabels,
    eofCount,
    status: warnings.length === 0 ? "PASS" : "WARN",
    warnings,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const jsonFlag = args.includes("--json");
  const target = args.find((a) => !a.startsWith("-"));
  if (!target) {
    console.error("Usage: node cli.mjs <file.pdf> [--json]");
    process.exit(1);
  }
  const abs = path.resolve(target);
  const stat = fs.statSync(abs);
  if (stat.size > MAX_BYTES) {
    console.error("Error: file exceeds 50 MB limit");
    process.exit(1);
  }
  const result = auditPdfToc(fs.readFileSync(abs));
  if (jsonFlag) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`File: ${path.basename(abs)}`);
    console.log(`Pages: ${result.pages} | Outlines: ${result.hasOutlines} (${result.outlineItems} titles) | Links: ${result.linkAnnots} | GoTo: ${result.goToActions} | PageLabels: ${result.hasPageLabels}`);
    console.log(`Status: ${result.status}`);
    for (const w of result.warnings) console.log(`  - ${w}`);
  }
}
