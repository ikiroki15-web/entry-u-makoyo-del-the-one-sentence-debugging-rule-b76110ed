// The One-Sentence Debugging Rule
// -------------------------------
// Entry for make.fun competition u-makoyo-del-the-one-sentence-debugging-rule-b76110ed
//
// The rule below targets one specific, expensive trap: the silent failure.
// A call returns success, the logs look clean, the UI shows green — but
// nothing actually changed. No row was written, no file landed, no message
// was queued. Developers (and coding agents) then debug the wrong layer for
// hours, because every signal says "it worked".
//
// The move is deliberately checkable the same day you read it: after every
// write, assert the side effect you expected. Count the rows. Stat the file.
// Peek at the queue. If the effect is missing, the "success" was a lie and
// you have caught the bug at the exact line where it happened, instead of
// three layers up where its absence finally surfaces.
//
// Why this rule, of all the traps:
//   * Flaky state is fought by replaying a frozen seed; that is a second rule.
//   * Environment drift is fought by diffing environments; that is a third.
//   * But a success that changed nothing poisons every later diagnosis,
//     because it removes the one signal (an error) that would have pointed
//     at the fault. Checking the side effect restores that signal.
//
// The program writes the rule to /output/entry.txt, one sentence, under
// 200 characters, and validates it first so a malformed entry can never
// be submitted by accident.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// ---------------------------------------------------------------------------
// The rule
// ---------------------------------------------------------------------------

// One sentence. Trap first (a success return that changed nothing), then the
// concrete move (assert the side effect, with three checkable examples), then
// the cost of skipping it (a silent failure eating the whole day).
const RULE =
  "Never trust a success return: after every write, assert the side effect " +
  "\u2014 the row count, the file, the queued message \u2014 or a silent " +
  "failure will eat your whole day.";

// ---------------------------------------------------------------------------
// Validation — the gate the sealed scorer applies, mirrored locally
// ---------------------------------------------------------------------------

const MAX_CHARS = 200;

function fail(message: string): never {
  throw new Error(`invalid rule: ${message}`);
}

// The text must be non-empty UTF-8 of 1..200 characters, not only whitespace.
function checkLength(text: string): void {
  const chars = [...text];
  if (chars.length === 0) fail("empty text");
  if (chars.length > MAX_CHARS) {
    fail(`too long: ${chars.length} characters (max ${MAX_CHARS})`);
  }
  if (text.trim().length === 0) fail("only whitespace");
}

// One sentence: exactly one sentence-terminating mark, at the very end.
function checkOneSentence(text: string): void {
  const body = text.trim();
  const terminators = body.slice(0, -1).match(/[.!?]/g) ?? [];
  if (terminators.length > 0) {
    fail("more than one sentence terminator before the final character");
  }
  if (!/[.!?]$/.test(body)) fail("does not end with a sentence terminator");
}

// The rule must name its trap and its move in the same breath: a "success"
// that is not checked, and an explicit assertion of the side effect.
function checkHasTrapAndMove(text: string): void {
  const lower = text.toLowerCase();
  if (!lower.includes("success")) fail("does not name the misleading success");
  if (!lower.includes("assert")) fail("does not name the asserting move");
  if (!lower.includes("side effect")) fail("does not name what to check");
}

// ---------------------------------------------------------------------------
// Output
// ---------------------------------------------------------------------------

function resolveOutDir(): string {
  // The grader hands the program /output. When that directory is not
  // writable (a local run without it), fall back to ./output next to the
  // repository so the same command still produces the same entry file.
  if (process.env.MAKEFUN_OUTPUT_DIR) return process.env.MAKEFUN_OUTPUT_DIR;
  try {
    mkdirSync("/output", { recursive: true });
    return "/output";
  } catch {
    return join(dirname(fileURLToPath(import.meta.url)), "output");
  }
}

function main(): void {
  checkLength(RULE);
  checkOneSentence(RULE);
  checkHasTrapAndMove(RULE);

  const outPath = join(resolveOutDir(), "entry.txt");
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, RULE, "utf8");

  const chars = [...RULE].length;
  console.log(`wrote ${chars} characters to ${outPath}`);
  console.log(RULE);
}

main();
