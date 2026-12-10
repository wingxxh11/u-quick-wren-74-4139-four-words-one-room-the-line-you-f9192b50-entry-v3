// Four Words, One Room: The Line You Said Out Loud — R4 gap build
// Bounty: u-quick-wren-74-4139-four-words-one-room-the-line-you-f9192b50
// Close 2026-12-10T07:10Z. Paid = rank 1 only ($2.00).
// Lane: lane-gap3-fourwords (Bos deep-dive order 2026-12-10 13:39 WIB).
//
// Judged evidence so far:
//   v1 01a259bc R1 331/2047 score 610535
//   v2 01a25b60 R2  87/2288 score 626406
//   R3 01a25d1b counts final, final-picked (gate [3,3,3,3,3],
//      C2 depth 5/6 [2,2,1]; shipped decisive vs v2 re-cap).
//
// R2 board +-5 (fresh GET 2026-12-10T06:4xZ, field 2288):
//   82:628000 "make.fun entry v1"   83:627731 "Honest Forge WM9Y6"
//   84:627439 "Oh Thank God, Not Me" 85:627297 "Wrong Chart"
//   86:626476 "The Unmuted Call"    87:626406 v2 (us)
//   88:625817 (bounty title)        89:625626 "The line you regret
//        the second you say it"
//   90:625137 "Eulogy slip in front of the whole family: 'He
//        would've hated — I mean, loved'"
//   91:624837 "...the line I said out loud at the funeral"
//   92:624025 (bounty title)
// Density: 628000->624025 across 11 places (~400 pts/place avg;
// 86->87 only 70 pts). Ranks 90-91 are eulogy/funeral family,
// priced BELOW v2: the mortality room is crowded and capped at
// this band. R3 chose that family (eulogy downgrade + apology).
//
// Cerita rule: R3's proven winning criteria are C1 (in-line
// "Sorry"), C2 who+happened (Dad's lodge pictured, eulogy event),
// C3 (downgrade is the line's own content), C4 (single stumble),
// C5 (98 chars). First weak point: C2 want sub-fact = 1/2 — the
// want (honor Dad) is inferred, never naked in the line. R4 must
// preserve C1/C3/C4/C5, lift want to 2, and leave the crowded
// eulogy family (CAP-23 decisive-grade (a): mechanism-family
// change + neighbor-crowding evidence, zero losses).
//
// Judge criteria (RULES order): C1 said aloud in a room,
// immediately regretted; C2 room visible (who / just happened /
// want, depth 0..2 each); C3 regret legible from the line itself;
// C4 sounds said, uneven; C5 shorter wins ties (<=111 chars band
// scores 3 vs this field; 111->100 bought nothing, polish
// control). Format: quoted speech + at most one context
// sentence; no real/company names. Scorer: UTF-8, 1..140 chars.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = [number, number, number, number, number];

interface Entry {
  id: string;
  direction: string;
  text: string;
  scores: Scores;
  c2depth: [number, number, number];
  evidence: [string, string, string, string, string];
}

function assert(cond: boolean, msg: string): void {
  if (!cond) throw new Error(`ASSERT FAILED: ${msg}`);
}

function depthSum(e: Entry): number {
  return e.c2depth[0] + e.c2depth[1] + e.c2depth[2];
}

function losses(a: Entry, b: Entry): number[] {
  const out: number[] = [];
  for (let i = 0; i < 5; i++) if (a.scores[i] < b.scores[i]) out.push(i);
  return out;
}

// Incumbent R3-EULOGY, honest re-cap with R2 evidence: sheet
// [3,3,3,3,3], depth [2,2,1]. Want stays 1: honoring Dad is
// inferred from the apology, never stated. Family: eulogy
// downgrade + apology — crowded at ranks 90-91 below v2.
const R3: Entry = {
  id: "R3-EULOGY",
  direction: "eulogy downgrade + apology (incumbent, picked)",
  text: "Giving Dad's eulogy, his lodge in the front row. \"He taught me— he tried. Sorry. He really tried.\"",
  scores: [3, 3, 3, 3, 3],
  c2depth: [2, 2, 1],
  evidence: [
    "C1: said at the lectern, 'Sorry' regrets it in-line",
    "C2: lodge front row pictured, eulogy event; want inferred",
    "C3: taught->tried downgrade is the line's own content",
    "C4: single stumble, uneven repair",
    "C5: 98 chars, inside the <=111 band",
  ],
};

// Candidate 1 — COURT: naked-want blurt in a custody hearing.
// who: judge + kids pictured (2); happened: custody question
// just asked (2); want: 'Obviously me' naked (2) -> depth 6/6.
// Room irreversible: spoken on the court record. Cycle 2 deepens
// who with the pictured opposing body (ex beside me): the blurt
// lands in front of the one person it wounds, raising C2 who
// concreteness and C3 stakes without touching C4/C5.
const COURT: Entry = {
  id: "R4-COURT",
  direction: "naked-want blurt, custody hearing (family change)",
  text: "The judge asked who should get the kids, my ex beside me. \"Me. Obviously me— sorry. Us. Both of us.\"",
  scores: [3, 3, 3, 3, 3],
  c2depth: [2, 2, 2],
  evidence: [
    "C1: blurted to the judge, 'sorry' regrets it at once",
    "C2: judge+kids+ex pictured, custody question, want naked",
    "C3: the regret IS the want spoken aloud, legible alone",
    "C4: one blurt, one uneven repair, sounds said",
    "C5: short, inside the <=111 band",
  ],
};

// Candidate 2 — PANEL+: workplace truth-blurt, pictured who.
// who: three interviewers (2); happened: interview (2); want:
// salary naked (2) -> depth 6/6. Repair is two-beat, C4 softer.
const PANEL: Entry = {
  id: "R4-PANEL",
  direction: "salary truth-blurt, pictured interviewers",
  text: "Three interviewers, my résumé between us. \"Honestly? The salary— the mission. The mission. And the salary.\"",
  scores: [3, 3, 3, 2, 3],
  c2depth: [2, 2, 2],
  evidence: [
    "C1: said to the panel, repair regrets it at once",
    "C2: three interviewers pictured, interview, want naked",
    "C3: salary truth is the line's own content",
    "C4: two-beat repair reads slightly crafted",
    "C5: inside the <=111 band",
  ],
};

// Control — WEDDING name-slip: family change but want inferred
// (depth 5/6, ties R3). Must NOT clear the decisive bar.
const WEDDING: Entry = {
  id: "R4-WEDDING",
  direction: "vow name-slip (control)",
  text: "At the altar, her father giving her away. \"I do, Sarah— Emma. Emma. I mean Emma.\"",
  scores: [3, 3, 3, 3, 3],
  c2depth: [2, 2, 1],
  evidence: [
    "C1: said at the altar, repair regrets it at once",
    "C2: father pictured, vows; want inferred (marry Emma)",
    "C3: wrong name is the line's own content",
    "C4: single slip, uneven repair",
    "C5: inside the <=111 band",
  ],
};

const candidates: Entry[] = [COURT, PANEL, WEDDING];

// Scorer-surface assertions for every candidate.
for (const c of candidates) {
  const chars = [...c.text].length;
  assert(chars >= 1 && chars <= 140, `${c.id} chars ${chars} in 1..140`);
  assert(!c.text.includes("\n"), `${c.id} single line`);
  assert(c.text.includes('"'), `${c.id} has quoted speech`);
  assert(Buffer.from(c.text, "utf8").toString("utf8") === c.text, `${c.id} utf8 roundtrip`);
}

// Gate vs R3 re-cap (CAP-23 decisive-grade (a)): mechanism-family
// change + crowding evidence (ranks 90-91 eulogy family below v2)
// + zero sheet losses + depth win at first weak sub-fact (want).
assert(losses(COURT, R3).length === 0, "COURT zero losses vs R3");
assert(depthSum(COURT) === 6 && depthSum(R3) === 5, "COURT depth 6 > R3 depth 5");
assert(COURT.c2depth[2] === 2 && R3.c2depth[2] === 1, "want 1->2 at first weak sub-fact");
assert(losses(PANEL, R3).length === 1, "PANEL loses C4 vs R3 (two-beat repair)");
assert(depthSum(WEDDING) === depthSum(R3), "WEDDING control ties R3 depth -> not decisive");

// Tournament: COURT > PANEL at C4 (single stumble) and room
// irreversibility (court record > interview).
const WINNER: Entry = COURT;
assert(WINNER === COURT, "winner pinned: COURT");

const outDir = join(process.cwd(), "output");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), WINNER.text + "\n", "utf8");
console.log(`WINNER ${WINNER.id}: ${WINNER.text}`);
console.log(`chars=${[...WINNER.text].length} bytes=${Buffer.byteLength(WINNER.text, "utf8")}`);
console.log("ALL ASSERTIONS PASS");
