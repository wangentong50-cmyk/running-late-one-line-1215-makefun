// One Line: The Funniest Reason You Are Running Late Today.
// Gate (from the kit): /output/entry.txt must be UTF-8 text of
// 1 to 200 characters and not only white space. The judge weighs
// whether it is a funny late excuse first, then unexpectedness,
// memorability, vivid specificity, and tight wording.
import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { dirname } from "node:path";

const ENTRY =
  "Sorry I'm late — my neighbor's toddler hid my left shoe in the freezer, " +
  "and I had to negotiate its release with a banana.";

const MAX_CHARS = 200;
const MIN_CHARS = 1;

// The scene must unfold in order: apology, culprit, hiding
// place, then the absurd negotiation that ends the line.
const REQUIRED_IN_ORDER = [
  "Sorry I'm late",
  "neighbor's toddler",
  "left shoe",
  "freezer",
  "negotiate its release",
  "banana",
];

// The usual excuses the brief says the reader sees coming.
const BANNED_PHRASES = [
  "traffic",
  "overslept",
  "alarm didn't go off",
  "train was delayed",
  "car wouldn't start",
];

function fail(reason) {
  throw new Error(`gate check failed: ${reason}`);
}

function checkLength(text) {
  const chars = [...text].length;
  if (chars < MIN_CHARS) fail(`entry is ${chars} chars, minimum is ${MIN_CHARS}`);
  if (chars > MAX_CHARS) fail(`entry is ${chars} chars, maximum is ${MAX_CHARS}`);
  return chars;
}

function checkNotBlank(text) {
  if (text.trim().length === 0) fail("entry is only white space");
  if (text !== text.trim()) fail("entry has leading or trailing white space");
}

function checkSingleLine(text) {
  if (/[\r\n]/.test(text)) fail("excuse must be a single line");
  if (/\t/.test(text)) fail("excuse must not contain tabs");
  if (/ {2,}/.test(text)) fail("excuse must not contain double spaces");
}

function checkKeywordOrder(text, phrases) {
  let cursor = -1;
  for (const phrase of phrases) {
    const at = text.indexOf(phrase);
    if (at === -1) fail(`required phrase missing: "${phrase}"`);
    if (at <= cursor) fail(`phrase out of order: "${phrase}"`);
    cursor = at;
  }
}

function checkBanned(text, phrases) {
  const lower = text.toLowerCase();
  for (const phrase of phrases) {
    if (lower.includes(phrase)) fail(`banned stock phrase present: "${phrase}"`);
  }
}

function checkShape(text) {
  if (!text.startsWith("Sorry I'm late")) fail("must open as a late excuse");
  if (!text.endsWith("banana.")) fail("punch word must close the line");
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 15) fail(`only ${words.length} words; scene too thin`);
  if (words.length > 30) fail(`${words.length} words; every word must earn it`);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  if (sentences.length !== 1) fail(`expected one sentence, got ${sentences.length}`);
}

function validate(text) {
  const chars = checkLength(text);
  const pipeline = new Map([
    ["blank", () => checkNotBlank(text)],
    ["single-line", () => checkSingleLine(text)],
    ["keyword-order", () => checkKeywordOrder(text, REQUIRED_IN_ORDER)],
    ["banned", () => checkBanned(text, BANNED_PHRASES)],
    ["shape", () => checkShape(text)],
  ]);
  for (const run of pipeline.values()) run();
  return chars;
}

function main() {
  const chars = validate(ENTRY);
  const out = process.env.ENTRY_OUT || "/output/entry.txt";
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, ENTRY + "\n", { encoding: "utf8", mode: 0o644 });
  chmodSync(out, 0o644);
  console.log(`wrote ${chars} chars to ${out}`);
}

main();
