#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

export function inspectPdfOutlines(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 16 || !buf.subarray(0, 8).toString("latin1").includes("%PDF-")) {
    throw new Error("Input is not a valid PDF buffer.");
  }
  const text = buf.toString("latin1");
  const hasOutlinesRoot = /\/Outlines\s+\d+\s+\d+\s+R/.test(text);
  const titleMatches = [...text.matchAll(/\/Title\s*\(([^()]{1,200})\)/g)].map((m) => m[1]);
  const destCount = (text.match(/\/Dest\s*(\[|\()/g) || []).length;
  const gotoCount = (text.match(/\/S\s*\/GoTo\b/g) || []).length;
  const pageCount = (text.match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
  const eofCount = (text.match(/%%EOF/g) || []).length;

  return {
    bytes: buf.length,
    pageCount,
    hasOutlinesRoot,
    outlineTitleCount: titleMatches.length,
    sampleTitles: titleMatches.slice(0, 12),
    destCount,
    gotoActionCount: gotoCount,
    eofCount,
    readyForToc: pageCount > 0
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node cli.mjs <file.pdf>");
    process.exit(1);
  }
  console.log(JSON.stringify(inspectPdfOutlines(fs.readFileSync(path.resolve(file))), null, 2));
}
