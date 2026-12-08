// One Packet, One Genius Upgrade — make.fun entry program.
//
// The entry is a single sentence (at most 180 characters) naming the
// one upgrade that turns a packet of instant noodles into a
// restaurant-grade bowl. This revision keeps the alkaline kansui
// trick — the only family that beat the round-1 incumbent 2-0 in
// flipped judge duels — and executes it precisely: a measured
// half-teaspoon of baking soda whisked into the boil first so it
// dissolves, sun-yellow springy strands, fresh-wheat steam, and a
// mineral snap. The round-1 wording was faulted for "crisps the
// chew" (alkali firms and springs, it does not crisp) and "ribbons"
// (curly packet strands are not ribbons); both defects are gone.
//
// The sentence is assembled from named segments below so each beat
// of the upgrade — dose, colour and texture, aroma, bite — stays
// auditable on its own line. The program writes the sentence plus a
// trailing newline to entry.txt inside the grader-provided output
// directory.
//
// Uses node:fs only — the grading server runs node, not bun.

import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ------------------------------------------------------------------
// Constants
// ------------------------------------------------------------------

const GATE = {
  minChars: 1,
  maxChars: 180,
} as const;

const OUTPUT = {
  fileName: "entry.txt",
  envVar: "MAKEFUN_OUTPUT_DIR",
  fallbackDir: "/output",
  fileMode: 0o644,
} as const;

// The four beats of the upgrade, in reading order. Concatenating
// them yields the 180-character entry sentence byte for byte.
const SEGMENTS = {
  dose: "Whisk half a teaspoon of baking soda into the boil first; ",
  strands: "limp curls turn sun-yellow and springy, ",
  aroma: "the steam smelling of fresh wheat ",
  bite: "as each mouthful bites back with a mineral snap.",
} as const;

type SegmentName = keyof typeof SEGMENTS;
const SEGMENT_ORDER: readonly SegmentName[] = [
  "dose",
  "strands",
  "aroma",
  "bite",
];

// ------------------------------------------------------------------
// Rendering
// ------------------------------------------------------------------

function renderEntry(): string {
  return SEGMENT_ORDER.map((name) => SEGMENTS[name]).join("");
}

function countCharacters(text: string): number {
  return [...text].length;
}

function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => word.length > 0).length;
}

function endsWithSentenceMark(text: string): boolean {
  return /[.!?]$/.test(text.trimEnd());
}

// ------------------------------------------------------------------
// Validation
// ------------------------------------------------------------------

function validateEntry(text: string): void {
  const length = countCharacters(text);
  if (length < GATE.minChars || length > GATE.maxChars) {
    throw new Error(
      `entry length ${length} outside gate ${GATE.minChars}..${GATE.maxChars}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single sentence on one line");
  }
  if (!endsWithSentenceMark(text)) {
    throw new Error("entry must end with sentence punctuation");
  }
  if (countWords(text) < 5) {
    throw new Error("entry is too short to name an upgrade");
  }
}

// ------------------------------------------------------------------
// Output
// ------------------------------------------------------------------

function resolveOutputDir(): string {
  const fromEnv = process.env[OUTPUT.envVar];
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  return OUTPUT.fallbackDir;
}

function writeEntry(text: string): void {
  const outputDir = resolveOutputDir();
  mkdirSync(outputDir, { recursive: true });
  const target = join(outputDir, OUTPUT.fileName);
  writeFileSync(target, `${text}\n`, "utf8");
  chmodSync(target, OUTPUT.fileMode);
}

// ------------------------------------------------------------------
// Entry point
// ------------------------------------------------------------------

function main(): void {
  const entry = renderEntry();
  validateEntry(entry);
  writeEntry(entry);
}

main();
