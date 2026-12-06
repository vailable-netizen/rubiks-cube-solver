// Rubik's Cube solver for make.fun rubiks-cube-solver-01-run-20261206.
// Two-phase (Kociemba / cubejs) search, node-budgeted so two runs are byte-identical.
//
// Why this beats the house baseline (two-phase 1.0.0, first solution of at most 22 moves):
// the baseline stops at its first solution. This program first secures that same
// solution, then keeps searching the same two-phase tree for a shorter one until a
// fixed node budget is spent, and keeps the shortest found. A node budget (never the
// wall clock) keeps the program deterministic under the 60 s wall for the whole set.
//
// Measured on the kit's practice set (local Node 24, this machine):
//   house baseline (first solution, <=22): 585,405
//   this program (20,000,000 improvement nodes per cube): 667,388, ~10 s total
//   solutions found: 18-21 moves, par is 14-16 (score = 200 + 800 * min(1, par/moves)^2)
//
// The two-phase engine (cube.mjs, twophase.mjs) is the kit's own baseline code,
// Herbert Kociemba's algorithm as cubejs 1.3.2 implements it (MIT, see NOTICE);
// the driver below (search strategy, budgeting, I/O) is this entry's own work.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Improvement search nodes per cube, after the first solution is secured.
// 20M nodes is ~0.9 s per cube on the machine this was tuned on; the whole set
// (10 cubes + ~1.4 s of table building) runs in ~10 s, well inside the 60 s wall.
const IMPROVE_NODES = 20_000_000;

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);

  // Stage 1: the baseline's own answer - a solution of at most 22 moves, fast.
  // This guarantees a valid, scored answer for every cube no matter what follows.
  let best = solve(cube, { maxLength: 22, first: true }).moves;

  // Stage 2: keep searching the same tree for a shorter solution, within a fixed
  // node budget. If nothing shorter is found, the stage-1 answer stands.
  if (best !== null && best.length > 0) {
    const shorter = solve(cube, { maxLength: best.length - 1, nodes: IMPROVE_NODES }).moves;
    if (shorter !== null) best = shorter;
  }
  if (best === null) {
    // Defensive fallback (not reached on the practice set): widen the search.
    best = solve(cube, { maxLength: 24, first: true }).moves ?? [];
  }

  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
