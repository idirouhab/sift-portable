"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

// Load the browser script with initialization and observers inactive.
const noop = () => {};
const context = {
  document: { body: { classList: { toggle: noop } }, addEventListener: noop },
  window: { addEventListener: noop },
  location: { hash: "" },
  icons: {},
  IntersectionObserver: class {},
  MutationObserver: class {
    observe() {}
  },
  load: () => new Promise(noop),
  fail: noop,
  poll: noop,
  setInterval: noop,
  timer: null,
};
vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, "../src/scan.js"), "utf8"),
  context,
);
const files = [
  { name: "Letter.PDF", kind: "Documents" },
  { name: "picture.JpG", kind: "Images" },
  { name: "x.jpeg", kind: "Images" },
  { name: "plan.unseen123", kind: "Other" },
  { name: "a.pdf.bak", kind: "Other" },
  { name: "jpg", kind: "Other" },
  { name: "a.csv", kind: "Documents" },
];
const rules = context.buildFileRules(files, {
  docx: "Documents",
  mp3: "Audio",
});
function check(input, ids, term = "") {
  const rule = rules.parse(input);
  assert.ok(rule, input);
  assert.equal(rule.term, term, input);
  assert.deepEqual(
    files.flatMap((f, i) => (rules.matches(f, rule) ? [i] : [])),
    ids,
    input,
  );
}
test("exact extensions include unfamiliar formats, regardless of case or preview support", () => {
  for (const prompt of [
    "keep pdf",
    "keep only PDFs",
    "keep only .pdf files",
    "show me the PDF documents",
    "*.pdf",
    "is this a pdf?",
    "keep files ending in .PDF",
    "keep only files with .pdf extension",
  ])
    check(prompt, [0]);
  check("keep only JPGs", [1]);
  check("only unseen123", [3]);
  check("keep only DOCX", []);
  check("keep only .neverSeen", []);
  check("Does this file match the following search brief? keep only csv", [6]);
});
test("unions, categories and complements", () => {
  check("keep only jpg or jpeg", [1, 2]);
  check("keep PDFs, JPGs and .csv files", [0, 1, 6]);
  check("show only images", [1, 2]);
  check("keep all except .pdf and images", [3, 4, 5, 6]);
  check("keep documents or .jpeg", [0, 2, 6]);
  check("exclude *.jpg", [0, 2, 3, 4, 5, 6]);
});
test("an explicit term refines the type locally", () => {
  check("Lucia PDF", [0], "Lucia");
  check("show PDFs containing Lucía", [0], "Lucía");
  check('find pdfs mentioning "Lucia Lopez"', [0], "Lucia Lopez");
});
test("ambiguous requests go to review, never a partial file-type rule", () => {
  for (const prompt of [
    "images of people",
    "keep only pdfs with signatures",
    "keep only pdf or invoices",
    "keep pdf and delete everything else",
    "delete all .jpg",
    "keep PDFs larger than 10 MB",
    "are these slides for a talk?",
    "keep only new invoices",
    "",
  ])
    assert.equal(rules.parse(prompt), null, prompt);
});
test("a visual scan uses the brief once, even with no supporting questions", () => {
  const text = "Photos of a rocky shore";
  const primary = "Does this file match the following search brief? " + text;
  const questions = (s) => Array.from(context.scanQuestions(text, s));
  assert.deepEqual(questions(""), [primary]);
  assert.deepEqual(
    questions(text + "\n" + primary + "\nIs it sunset?\nIs it sunset?"),
    [primary, "Is it sunset?"],
  );
  assert.deepEqual(questions("keep only JPG"), [primary, "keep only JPG"]);
  assert.deepEqual(Array.from(context.scanQuestions("", "A?\nB?")), [
    "A?",
    "B?",
  ]);
});
