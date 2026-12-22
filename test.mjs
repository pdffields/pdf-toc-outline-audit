import test from "node:test";
import assert from "node:assert/strict";
import { inspectPdfOutlines } from "./cli.mjs";

test("1. detects /Outlines root, bookmark titles, and /GoTo targets", () => {
  const pdf = Buffer.from(
    "%PDF-1.7\n1 0 obj << /Type /Catalog /Outlines 2 0 R /Pages 3 0 R >> endobj\n" +
    "2 0 obj << /Type /Outlines /Count 2 >> endobj\n" +
    "4 0 obj << /Title (Chapter 1 Overview) /A << /S /GoTo /D [5 0 R /Fit] >> >> endobj\n" +
    "5 0 obj << /Type /Page >> endobj\n%%EOF\n",
    "latin1"
  );
  const r = inspectPdfOutlines(pdf);
  assert.equal(r.hasOutlinesRoot, true);
  assert.equal(r.outlineTitleCount, 1);
  assert.equal(r.gotoActionCount, 1);
  assert.equal(r.pageCount, 1);
});

test("2. reports missing outlines on flat PDF cleanly", () => {
  const pdf = Buffer.from("%PDF-1.7\n1 0 obj << /Type /Page >> endobj\n%%EOF\n", "latin1");
  const r = inspectPdfOutlines(pdf);
  assert.equal(r.hasOutlinesRoot, false);
  assert.equal(r.outlineTitleCount, 0);
  assert.equal(r.readyForToc, true);
});

test("3. rejects non-PDF inputs", () => {
  assert.throws(() => inspectPdfOutlines(Buffer.from("plain text file content")), /not a valid PDF/);
});
