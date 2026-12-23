import test from "node:test";
import assert from "node:assert/strict";
import { auditPdfToc } from "./cli.mjs";

test("passes PDF with /Outlines, /Title, and clickable /Link /GoTo anchors", () => {
  const pdf = Buffer.from(
    "%PDF-1.7\n1 0 obj << /Type /Catalog /Outlines 2 0 R /PageLabels <<>> >> endobj\n" +
    "2 0 obj << /Type /Outlines /First 3 0 R >> endobj\n" +
    "3 0 obj << /Title (Chapter 1) /Dest [4 0 R /Fit] >> endobj\n" +
    "4 0 obj << /Type /Page /Annots [5 0 R] >> endobj\n" +
    "5 0 obj << /Subtype /Link /A << /S /GoTo /D [4 0 R /Fit] >> >> endobj\n%%EOF\n",
    "latin1"
  );
  const res = auditPdfToc(pdf);
  assert.equal(res.status, "PASS");
  assert.equal(res.hasOutlines, true);
  assert.equal(res.outlineItems, 1);
  assert.equal(res.linkAnnots, 1);
  assert.equal(res.goToActions, 1);
});

test("warns when /Outlines are missing", () => {
  const pdf = Buffer.from("%PDF-1.7\n1 0 obj << /Type /Page >> endobj\n%%EOF\n", "latin1");
  const res = auditPdfToc(pdf);
  assert.equal(res.status, "WARN");
  assert.equal(res.hasOutlines, false);
});

test("rejects non-PDF header", () => {
  assert.throws(() => auditPdfToc(Buffer.from("plain text")), /Not a valid PDF/);
});
