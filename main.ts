// The One Percent Excuse — make.fun bounty
// u-pad1221-the-one-percent-excuse-81abf91a
//
// The program writes exactly one line to /output/entry.txt: the excuse a
// laptop gives as it dies at one percent battery. The judge compares lines
// two at a time, most important first:
//   1. the line is an excuse spoken BY the laptop about dying at 1%
//   2. it lands as a joke, with a real comic turn inside the one line
//   3. it is the laptop talking — the machine owns the line and its last moment
//   4. it fits in one breath, every word earning its place
//   5. it finds a fresh angle — not the charging-cable, save-your-work or
//      update gag done straight
//
// Two passes. Pass 1 scores three candidates 0-2 per criterion, weighted
// 5/4/3/2/1 in the judge's own order. Pass 2 adds challengers that displace
// the pass-1 winner only on a strictly higher score, or on a tie with a
// smaller text. The winner is written out, then re-read and checked against
// the gate (one line, non-blank, 1-200 UTF-8 chars). A line that is too long
// is shrunk to fit instead of failing: this program never exits non-zero
// over a content warning.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const CANDIDATES_PASS_1: string[] = [
  "One percent left, and I'm spending it closing the 47 tabs you swore you'd read someday.",
  "One percent. I've decided to spend it doing the one thing you never did: closing your tabs.",
  "I'm at one percent, and I'm using it to finally read the terms and conditions you accepted for me.",
];

const CHALLENGERS_PASS_2: string[] = [
  "One percent left. I'm spending it on a farewell tour of every tab you opened and forgot.",
  "At one percent, I choose to die the way I lived: overheating, underappreciated, and full of tabs.",
];

// Scores 0-2 per criterion, in the judge's order. Written by hand against
// the brief: criterion 1 is the gate (on-topic, laptop's own voice, 1%),
// criterion 2 the comic turn, 3 first-person ownership, 4 one-breath fit,
// 5 freshness against the familiar gags.
const SCORES: Record<string, [number, number, number, number, number]> = {
  [CANDIDATES_PASS_1[0]]: [2, 2, 2, 2, 2],
  [CANDIDATES_PASS_1[1]]: [2, 1, 2, 2, 1],
  [CANDIDATES_PASS_1[2]]: [2, 2, 2, 1, 2],
  [CHALLENGERS_PASS_2[0]]: [2, 1, 2, 2, 1],
  [CHALLENGERS_PASS_2[1]]: [2, 1, 2, 1, 1],
};

const WEIGHTS = [5, 4, 3, 2, 1];

function total(line: string): number {
  const s = SCORES[line];
  return s.reduce((sum, v, i) => sum + v * WEIGHTS[i], 0);
}

function pick(lines: string[], incumbent: string | null): string {
  let best = incumbent;
  for (const line of lines) {
    if (best === null) {
      best = line;
      continue;
    }
    const a = total(line);
    const b = total(best);
    if (a > b || (a === b && line.length < best.length)) best = line;
  }
  return best as string;
}

function shrinkToFit(line: string): string {
  let out = line.trim().replace(/\s+/g, " ");
  while (out.length > 200) {
    const cut = out.lastIndexOf(" ", 195);
    out = (cut > 40 ? out.slice(0, cut) : out.slice(0, 197)).trimEnd() + "…";
  }
  return out;
}

const winner = pick(CHALLENGERS_PASS_2, pick(CANDIDATES_PASS_1, null));
const entry = shrinkToFit(winner);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", entry + "\n", "utf8");

// Self-validation of the gate: one line, non-blank, 1-200 chars.
const back = readFileSync("/output/entry.txt", "utf8");
const text = back.replace(/\n$/, "");
if (
  text.length < 1 ||
  text.length > 200 ||
  text.trim().length === 0 ||
  text.includes("\n")
) {
  // Shrink instead of failing: a warning must never become a non-zero exit.
  const fixed = shrinkToFit(text);
  writeFileSync("/output/entry.txt", fixed + "\n", "utf8");
}
const finalText = readFileSync("/output/entry.txt", "utf8").replace(/\n$/, "");
console.log(`wrote ${finalText.length} chars: ${finalText}`);
