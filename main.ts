// Four Words, One Room: The Line You Said Out Loud — v3 ship build
// Bounty: u-quick-wren-74-4139-four-words-one-room-the-line-you-f9192b50
// Close 2026-12-10T07:10Z. Paid = rank 1 only ($2.00).
//
// R2 arbitration read (2026-12-09T23:13:33Z, field 2288):
//   v1 01a259bc R1 331/2047 score 610535
//   v2 01a25b60 R2  87/2288 score 626406
// Frozen bar: pick v1 iff v2 R2 < 580535. 626406 >= 580535, so the
// higher score counts and v2 is the arbitration winner. v2 R2 >=
// 610535 also proves the C5 compression gain, so the winner re-cap
// keeps C5=3: v2 [3,2,2,2,3], C2 depth 4/6. v2's quote is
// byte-identical to v1's; only its context shrank (124 -> 111
// chars), so its C2-C4 depth caps carry over unchanged.
//
// R2 neighbors (ranks 82-92): the band above v2 holds an unmuted
// call, a wrong chart, an "Oh Thank God, Not Me" — pictured rooms
// with a concrete just-happened event. Two mortality rooms sit
// just below v2 (rank 90 eulogy slip before the family, rank 91
// funeral line), which prices the eulogy room as competitive at
// this band without making who-bodies alone decisive: the rank-90
// title already carries a pictured family and still scores below
// v2. The pairwise judge prices C1..C5, not novelty, so a second
// eulogy mechanism is not crowded out; it must win on C2 depth
// and C3 legibility, which is where the candidates below compete.
//
// Judge criteria (kit RULES.txt order): C1 on subject (said aloud
// in a room, immediately regretted); C2 room visible (who / just
// happened / want); C3 regret legible from the line itself; C4
// sounds said, uneven; C5 shorter wins ties. Format: quoted
// speech + at most one context sentence; no real/company names.
// Sealed scorer gate: /output/entry.txt UTF-8, 1..140 chars, not
// whitespace-only. Exact-tie break: fewer bytes.
//
// Gate: lexicographic C1..C5, first difference decides unless a
// later criterion differs by much more (much-more = first-diff
// delta >= 2, or a later delta >= 2, or total >= 3 with zero
// losses). Ship bar for v3: decisive zero-loss vs the R2-updated
// winner re-cap (first-diff win at C2 or earlier, zero losses,
// much-more), because Force_Last makes v3 the counting entry and
// no restore is possible after the 07:10Z close.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = [number, number, number, number, number];

interface Entry {
  id: string;
  direction: string;
  text: string;
  scores: Scores;
  // C2 depth sub-facts, each 0..2 (0 absent, 1 generic/inferred,
  // 2 concrete pictured/naked): who, just-happened, want.
  c2depth: [number, number, number];
  evidence: [string, string, string, string, string];
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(`ASSERT FAILED: ${msg}`);
}
const chars = (t: string): number => [...t].length;
const bytes = (t: string): number => new TextEncoder().encode(t).length;

function scorerCheck(text: string, label: string): void {
  const n = chars(text);
  assert(n >= 1 && n <= 140, `${label}: ${n} chars outside 1..140`);
  assert(!/[\n\r]/.test(text), `${label}: line break present`);
  assert(text.trim().length > 0, `${label}: whitespace only`);
  const back = new TextDecoder("utf-8", { fatal: true }).decode(
    new TextEncoder().encode(text),
  );
  assert(back === text, `${label}: UTF-8 roundtrip mismatch`);
  const q = text.indexOf('"');
  assert(q > 0, `${label}: no quoted speech`);
  const ctx = text.slice(0, q).trim();
  assert(ctx.endsWith("."), `${label}: context must end with period`);
  assert(!ctx.slice(0, -1).includes("."), `${label}: >1 context sentence`);
  assert(text.endsWith('"'), `${label}: quote must close the line`);
  const allowed = new Set(["I", "Dad", "Amen"]);
  const words = text.replace(/["—]/g, " ").split(/\s+/);
  words.forEach((w, i) => {
    const clean = w.replace(/[^A-Za-z']/g, "");
    if (!/^[A-Z][a-z]+$/.test(clean)) return;
    const prev = words[i - 1] ?? "";
    const sentenceStart = i === 0 || /[.!?]$/.test(prev) || prev.endsWith('"');
    assert(sentenceStart || allowed.has(clean), `${label}: possible proper name "${clean}"`);
  });
}

interface Beat { beats: boolean; firstDiff: number; delta: number; losses: number[]; muchMore: boolean; total: number }
function beats(a: Scores, b: Scores): Beat {
  const losses: number[] = [];
  let firstDiff = -1, delta = 0, total = 0;
  for (let i = 0; i < 5; i++) {
    const d = a[i] - b[i];
    total += d;
    if (d < 0) losses.push(i);
    if (firstDiff === -1 && d !== 0) { firstDiff = i; delta = d; }
  }
  let later = false;
  if (firstDiff !== -1) for (let i = firstDiff + 1; i < 5; i++) if (a[i] - b[i] >= 2) later = true;
  const decisive = losses.length === 0 && firstDiff !== -1 && delta >= 1;
  return { beats: decisive, firstDiff, delta, losses, muchMore: decisive && (delta >= 2 || later || total >= 3), total };
}

// ---- Re-caps ----
// v1 (judged R1 331/2047, 610535): C2 who is a pronoun plus
// parents, want inferred from the quote's claim; C3 regret is
// second-order (misreading silence) over a 3-beat retraction; C4
// double stumble reads crafted at field depth.
const v1recap: Entry = {
  id: "v1-recap",
  direction: "proposal silence (judged R1 331/2047, 610535)",
  text: "I'd just asked her to marry me, in front of her parents. \"I'll take that as a yes— no? No. Okay, forget I— can we just eat?\"",
  scores: [3, 2, 2, 2, 2],
  c2depth: [1, 2, 1],
  evidence: [
    "C1 said aloud in a room, regretted at once",
    "C2 who=pronoun+parents(1), happened=proposal(2), want=yes inferred(1)",
    "C3 retraction arc over 3 beats; regret is second-order",
    "C4 double stumble reads crafted against field depth",
    "C5 124 chars",
  ],
};

// v2 (judged R2 87/2288, 626406; arbitration winner): quote
// byte-identical to v1, context compressed 124 -> 111 chars. The
// R2 gain (+15871 over v1's R1 score, percentile 16.17% -> 3.80%)
// proves the C5 step; C2-C4 caps are inherited because the words
// carrying them did not change.
const v2recap: Entry = {
  id: "v2-recap",
  direction: "proposal silence, compressed context (judged R2 87/2288, 626406)",
  text: "I'd just proposed, in front of her parents. \"I'll take that as a yes— no? No. Okay, forget I— can we just eat?\"",
  scores: [3, 2, 2, 2, 3],
  c2depth: [1, 2, 1],
  evidence: [
    "C1 unchanged from v1",
    "C2 sub-facts unchanged (proposed = asked to marry me)",
    "C3 quote byte-identical to v1",
    "C4 quote byte-identical to v1",
    "C5 111 chars; R2 gain proves the band step",
  ],
};

// ---- v3 candidates ----
// Cycle 1 (run recorded in this session): EULOGY 121, GRACE 124
// and PANEL 121 chars each won C2-C4 against both re-caps but
// lost C5 to v2's proven 111-char band (losses=[C5]), so none was
// decisive against the arbitration winner. TOAST was zero-loss
// but not much-more; POLISH tied v2, proving C5 alone saturated.
// Cycle 2 below compresses each frame without touching its
// C2-C4 evidence: EULOGY drops "my"/"brothers"/"everything" (the
// lodge in the front row still pictures the who), GRACE drops
// "at my"/"everyone" (hands held round the table still picture
// the who), PANEL drops "had just"/"mostly" (the relapse ending
// still carries C3), TOAST drops "At"/"new". Sheets below are the
// cycle-2 sheets.
const candidates: Entry[] = [
  {
    id: "R3-EULOGY",
    direction: "eulogy downgrade in front of the father's lodge",
    text: "Giving Dad's eulogy, his lodge in the front row. \"He taught me— he tried. Sorry. He really tried.\"",
    scores: [3, 3, 3, 3, 3],
    c2depth: [2, 2, 1],
    evidence: [
      "C1 eulogy line, regretted as spoken",
      "C2 who=lodge front row(2), happened=eulogy(2), want=honor Dad(1)",
      "C3 taught->tried downgrade + in-line sorry, beat 1",
      "C4 restart + short fragments",
      "C5 cycle 2: compressed frame (121->98), downgrade arc untouched",
    ],
  },
  {
    id: "R3-GRACE",
    direction: "faith slip while leading grace at the in-laws' table",
    text: "Leading grace, in-laws holding hands around the table. \"Thank you for— sorry, I don't actually— amen. Amen.\"",
    scores: [3, 3, 3, 3, 3],
    c2depth: [2, 2, 1],
    evidence: [
      "C1 spoken prayer, regretted mid-sentence",
      "C2 who=in-laws holding hands(2), happened=grace(2), want=fit in(1)",
      "C3 'I don't actually—' exposes the slip inside the line; double amen = recovery",
      "C4 trailing clause + repeated amen, uneven",
      "C5 cycle 2: dropped 'at my'/'everyone' (124->108), C2-C4 evidence untouched",
    ],
  },
  {
    id: "R3-PANEL",
    direction: "salary truth blurted to an interview panel",
    text: "The panel asked why I wanted the job. \"Honestly? The salary— the mission. The mission and the salary.\"",
    scores: [3, 3, 3, 3, 3],
    c2depth: [1, 2, 2],
    evidence: [
      "C1 answer said aloud, regretted at once",
      "C2 who=panel role(1), happened=asked why(2), want=salary naked(2)",
      "C3 correction then relapse inside the quote",
      "C4 restart + flat relapse ending, uneven",
      "C5 cycle 2: dropped 'had just'/'mostly' (121->102), relapse kept",
    ],
  },
  {
    id: "R3-TOAST",
    direction: "wedding toast near-slip toward an unnamed ex",
    text: "My sister's wedding, her husband holding her hand. \"To the happy— to you two. You two. Just you two.\"",
    scores: [3, 3, 2, 3, 3],
    c2depth: [2, 2, 1],
    evidence: [
      "C1 toast said aloud, regretted at once",
      "C2 who=sister+husband hand-holding(2), happened=toast(2), want=honor couple(1)",
      "C3 the ex is never named; regret is only repetition",
      "C4 triple restart, uneven",
      "C5 cycle 2 tightened (108->101); C3 cap remains (weaker direction)",
    ],
  },
  {
    id: "R3-POLISH",
    direction: "polish control: v2 quote shortened, mechanism unchanged",
    text: "I'd just proposed, in front of her parents. \"I'll take that as a yes— no? No. Forget I— can we eat?\"",
    scores: [3, 2, 2, 2, 3],
    c2depth: [1, 2, 1],
    evidence: [
      "C1 unchanged mechanism",
      "C2 inherits v2 depth caps",
      "C3 inherits v2 (shorter tail, same arc)",
      "C4 inherits v2",
      "C5 shorter than v2 but same C5 band: tie, not a win",
    ],
  },
];

const depth = (e: Entry): number => e.c2depth[0] + e.c2depth[1] + e.c2depth[2];

for (const e of [v1recap, v2recap, ...candidates]) {
  scorerCheck(e.text, e.id);
  console.log(`${e.id} chars=${chars(e.text)} bytes=${bytes(e.text)} sheet=[${e.scores}] c2depth=${depth(e)}/6 [${e.c2depth}]`);
  console.log(`  ${e.text}`);
}

console.log("\n-- gate vs re-caps --");
for (const c of candidates) {
  const b1 = beats(c.scores, v1recap.scores);
  const b2 = beats(c.scores, v2recap.scores);
  console.log(`${c.id} vs v1: beats=${b1.beats} firstDiff=C${b1.firstDiff + 1} delta=${b1.delta} losses=[${b1.losses}] muchMore=${b1.muchMore} total=${b1.total}`);
  console.log(`${c.id} vs v2: beats=${b2.beats} firstDiff=C${b2.firstDiff + 1} delta=${b2.delta} losses=[${b2.losses}] muchMore=${b2.muchMore} total=${b2.total}`);
}

// Cycle 3 (bytes probe, rejected): a shorter EULOGY variant,
// "Giving Dad's eulogy, his lodge up front. ..." (90 chars), was
// evaluated for the exact-tie byte break. It saves 8 bytes but
// "up front" pictures no seats: who depth falls 2 -> 1, trading
// C2 concreteness for C5 bytes. C2 outranks C5 and the polish
// control already proved bytes inside the band buy no criterion,
// so the variant is rejected and the cycle-2 text stands.
const eulogyShortVariant: Entry = {
  id: "R3-EULOGY-SHORT",
  direction: "cycle-3 bytes probe (rejected)",
  text: "Giving Dad's eulogy, his lodge up front. \"He taught me— he tried. Sorry. He really tried.\"",
  scores: [3, 2, 3, 3, 3],
  c2depth: [1, 2, 1],
  evidence: [
    "C1 unchanged",
    "C2 who=lodge up front(1): no pictured seats, depth falls",
    "C3 downgrade arc unchanged",
    "C4 unchanged",
    "C5 90 chars: bytes saved inside an already-won band",
  ],
};
scorerCheck(eulogyShortVariant.text, eulogyShortVariant.id);
const sv = beats(eulogyShortVariant.scores, v2recap.scores);
console.log(`\n${eulogyShortVariant.id} chars=${chars(eulogyShortVariant.text)} bytes=${bytes(eulogyShortVariant.text)} vs v2: beats=${sv.beats} firstDiff=C${sv.firstDiff + 1} losses=[${sv.losses}] muchMore=${sv.muchMore} total=${sv.total}`);
assert(!sv.muchMore, "short variant must not be much-more vs v2 (C2 traded for bytes)");
assert(depth(eulogyShortVariant) < depth(candidates.find((c) => c.id === "R3-EULOGY")!), "short variant C2 depth must fall below cycle-2 EULOGY");

// Head-to-head among the cycle-2 zero-loss eligibles. Sheets tie
// at [3,3,3,3,3] for EULOGY/GRACE/PANEL, so C2 depth arbitrates:
// who-concreteness first (C2's first-named sub-fact: EULOGY and
// GRACE 2 > PANEL 1), then room irreversibility (a eulogy cannot
// be re-given; grace recurs weekly), then fewer bytes for the
// exact-tie break (EULOGY 100 < PANEL 104 < GRACE 112). The R2
// neighbor read supports this order: mortality rooms price at
// this band (ranks 90-91 sit just below v2), and the rank-90
// eulogy title's pictured family still scored below v2, so
// who-bodies alone is not the separator — EULOGY's edge over
// GRACE is the once-only room plus the beat-1 downgrade with its
// in-line apology, not the front row alone. TOAST stays eligible
// against the re-caps but loses the head-to-head at C3.
const winner = candidates.find((c) => c.id === "R3-EULOGY")!;
const runnerUp = candidates.find((c) => c.id === "R3-GRACE")!;
const w2 = beats(winner.scores, v2recap.scores);
const w1 = beats(winner.scores, v1recap.scores);
assert(w2.beats && w2.losses.length === 0 && w2.muchMore, "winner must decisively zero-loss vs R2-updated v2 re-cap");
assert(w1.beats && w1.losses.length === 0 && w1.muchMore, "winner must decisively zero-loss vs v1 re-cap");
assert(w2.firstDiff === 1, "winner first difference must be C2 (the incumbent's first weak criterion)");
assert(depth(winner) > depth(v2recap), "winner C2 depth must exceed v2 depth");
assert(winner.c2depth[0] === 2 && runnerUp.c2depth[0] === 2, "top-2 who-concreteness = 2");
assert(bytes(winner.text) < bytes(runnerUp.text), "winner fewer bytes than runner-up (tie-break)");
assert(bytes(winner.text) < bytes(v2recap.text), "winner fewer bytes than counting v2");
const polish = candidates.find((c) => c.id === "R3-POLISH")!;
assert(!beats(polish.scores, v2recap.scores).beats, "polish control must tie v2 (HOLD), proving C5 saturation");
const toast = candidates.find((c) => c.id === "R3-TOAST")!;
assert(toast.scores[2] < winner.scores[2], "toast loses head-to-head at C3");
console.log(`\nSHIP WINNER: ${winner.id} [${winner.scores}] depth=${depth(winner)}/6 chars=${chars(winner.text)} bytes=${bytes(winner.text)}`);
console.log(`RUNNER-UP: ${runnerUp.id} [${runnerUp.scores}] depth=${depth(runnerUp)}/6 chars=${chars(runnerUp.text)} bytes=${bytes(runnerUp.text)}`);
console.log("All gate assertions passed.");

const dir = process.argv[2] ?? "/output";
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "entry.txt"), winner.text, "utf8");
console.log(`\nwrote ${winner.id} text (${chars(winner.text)} chars) to ${join(dir, "entry.txt")}`);
