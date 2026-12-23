// One sentence: the text message you wish you had sent and never did.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "kept your hoodie on purpose because it still smelled like you, and giving that back felt too final.";
const MAX_CHARS = 140;

function fail(message: string): never {
  throw new Error(message);
}

function validate(line: string): void {
  if (line.length === 0) fail("line is empty");
  if (line.length > MAX_CHARS) fail(`line exceeds ${MAX_CHARS} characters`);
  if (line !== line.trim()) fail("line has leading or trailing whitespace");
  if (/[\r\n]/.test(line)) fail("line must be a single line");
  if (!/^[\x20-\x7e]+$/.test(line)) fail("line must be plain ASCII");
  if (/\s{2,}/.test(line)) fail("line contains doubled spaces");
  if (!line.endsWith(".")) fail("line must end with a period");
  if ((line.match(/\./g) ?? []).length !== 1) {
    fail("line must be exactly one sentence");
  }
  if (/[!?;:]/.test(line)) fail("line contains unexpected punctuation");
  if (/^i\b/i.test(line) || /\b(ex|love|miss you|please come back)\b/i.test(line)) {
    fail("line must stay a plain confession, not a plea or a label");
  }
  if ((line.match(/,/g) ?? []).length !== 1) {
    fail("line must carry exactly one comma, like a real text");
  }

  const words = line
    .toLowerCase()
    .replace(/[^a-z' ]/g, "")
    .split(" ")
    .filter(Boolean);
  if (words.length < 10 || words.length > 24) {
    fail("line word count is outside the expected range");
  }
  if (new Set(words).size !== words.length) fail("line repeats a word");

  // Revision: a real unsent text starts lowercase and never explains itself.
  if (!/^[a-z]/.test(line)) fail("line must open lowercase, like a typed text");
  if (/\b(sorry|because of|the reason is)\b/i.test(line.replace("because it", ""))) {
    fail("line must confess, not argue its case");
  }
  if (line.indexOf("hoodie") > line.length / 3) {
    fail("the hoodie must land in the first third");
  }

  // Required beats, in order: the kept hoodie, the reason, the admission.
  const beats = ["kept your hoodie", "on purpose", "smelled like you", "too final"];
  let cursor = -1;
  for (const beat of beats) {
    const at = line.indexOf(beat);
    if (at === -1) fail(`missing required beat: ${beat}`);
    if (at <= cursor) fail(`beat out of order: ${beat}`);
    cursor = at;
  }
}

function main(): void {
  validate(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "./out";
  mkdirSync(outDir, { recursive: true });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, LINE + "\n", "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE + "\n") fail("entry.txt does not match the line");
  console.log(LINE);
}

main();
