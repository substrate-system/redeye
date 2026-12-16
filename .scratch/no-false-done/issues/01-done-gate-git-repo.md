# 01: A ticket with an open box is not done, in a git repo

**What to build:** In a git repo, a ticket whose agent exited 0, made a
commit and passed the test gate, but left a box open, stays
`ready-for-agent`. redeye never ticks a box the agent did not tick in the
ticket file or report on its output. After the test gate passes in the
ticket's worktree, redeye reads the ticket file there, applies the items
the agent reported, and looks for an open box (boxes in fenced code
blocks are ignored, a ticket with no boxes has none open). This runs
before adversarial review, so an incomplete ticket spends no review.

An open box is a new failure outcome, `incomplete`, beside `exit`,
`tests`, `install` and `review`, with its own progress note. The branch
is kept and not merged, the ticket stays `ready-for-agent`, and it joins
the run's failed set so its dependents stay blocked, as a failing test
gate does today. It is not retried within the run, whatever `--retries`
is. The next run continues the kept branch. The reported items are still
written into the base checkout's ticket file, as `checkItems` does for a
failed ticket. This holds with an empty test command.

`markDone` stops ticking boxes and only sets the status line;
`checkAllItems` is removed. The existing test "markDone checks off all
remaining items" asserted the bug and is replaced by one asserting
`markDone` leaves the boxes as they are.

**Blocked by:** None (can start immediately)

**Touches:** `src/orchestrator.ts` (`markDone`, `checkAllItems`,
`checkItems`, `parseChecklistItems`, the `failed` outcome type and
`failureNote`, the attempt function after `runTestGate`, the outcome
handling in `runWavesIsolated`), `src/progress.ts` if the progress note
needs a new reason, `test/orchestrator.test.ts`,
`test/integration.test.ts`, a mock agent under `test/` that commits
without ticking and one that reports only some items.

**Status:** ready-for-agent

- [ ] An agent that commits and exits 0 but ticks nothing, on a ticket
  with two boxes, leaves the ticket `ready-for-agent` with both boxes
  open, its branch unmerged and kept, and the run not all done
- [ ] An agent that reports one of two boxes leaves that box checked,
  the other open, and the ticket `ready-for-agent`
- [ ] An agent that ticks every box in the ticket file, or reports every
  item, gets the ticket `done` and merged, with no box ticked by redeye
  on its own
- [ ] A ticket with no boxes and a passing test command is `done`
- [ ] A ticket blocked by an incomplete ticket never runs in that run
- [ ] With an empty test command, a ticket with an open box is still not
  `done`
- [ ] An incomplete ticket is not retried with `--retries` above 0
- [ ] An incomplete ticket spends no adversarial review
- [ ] The progress file records the incomplete ticket as not done, with
  its own note
- [ ] `markDone` leaves the boxes of the ticket file as they are
