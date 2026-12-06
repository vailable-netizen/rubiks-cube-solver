# Rubik's Cube solver — make.fun rubiks-cube-solver-01-run-20261206

Two-phase (Kociemba / cubejs) solver that beats the house baseline by searching
longer, not by guessing: it first secures the baseline's first solution (at most
22 moves), then keeps searching the same two-phase tree for a shorter one until a
fixed node budget (20,000,000 nodes per cube) is spent, keeping the shortest found.

Practice set (kit): **667,388** vs house baseline **585,405**, ~10 s for all 10 cubes
(local run; the 60 s wall is budgeted by nodes, never by the clock, so two runs
are byte-identical).

Files: `main.ts` is this entry's driver; `cube.mjs` / `twophase.mjs` are the kit's
own two-phase engine (Kociemba as cubejs 1.3.2, MIT — see `NOTICE` / `LICENSE`).
