# No false done: a ticket is done only when every box is checked

**Status:** ready-for-agent

**Date:** 2026-12-15

## Problem Statement

redeye marks a ticket `done` when its run did not do the work, and
ticks every one of its boxes to match. The Operator then cannot tell a
ticket that passed from one whose agent said it was blocked.

It happened in pds's `knitting-party-launch` spec. Its tickets are
live checks: an agent reads a precondition (an account exists, a
go-ahead line is filled in), and when one fails it writes a dated
comment, ticks nothing, commits, and exits 0. Every ticket from 04 to
23 went `done` that way twice on 2026-12-14 and 2026-12-15, with every
box ticked, and a `redeye: update ticket checklists` commit after each.
The branch redeye merged for 04 (`pds--knitting-party-launch-04-staging-account-path`)
still has seven open boxes and a comment saying it was blocked.

What redeye does today:

1. `markDone` checks off every box still open in the ticket before it
   sets `**Status:** done`, on the reasoning that a done ticket's
   items are complete by definition. It is called whenever a ticket
   gets through its run, so it turns "the run ended cleanly" into
   "every acceptance criterion passed".
2. Getting through a run means: in a git repo (`runWavesIsolated`,
   always taken when the project is a git repo), the agent exited 0,
   made a commit, and the test command passed in its worktree; outside
   a git repo (`runWaves`), only that the agent exited 0. `runWaves`
   passes the test command to the agent's prompt as text and never
   runs it.
3. The default test command is the project's `npm test`. A ticket
   whose work is outside the code (a live check, a docs read, a
   blocked precondition) changes no test, so the gate always passes.

The workaround, a `--test-cmd` that also fails while the ticket's own
file has an open box, works only if the Operator remembers it, builds
the ticket path from the branch name by hand, and repeats it on every
run. It was in the launch spec and still did not stop the second
false `done`.

## Solution

A ticket is `done` only when its run passed the test gate and none of
its boxes is still open. redeye never ticks a box the agent did not
tick in the ticket file or report on its output. A ticket with an open
box after its run stays `ready-for-agent`, is reported as incomplete
with the boxes still open, keeps its branch for the next run, and
keeps its dependents blocked. This holds in both modes, and with any
test command, including none.

## User Stories

1. As the Operator, I want a ticket whose agent left a box open to
   stay `ready-for-agent`, so that `done` means every acceptance
   criterion was reported as met.
2. As the Operator, I want the boxes of a ticket to be ticked only
   when its agent ticked or reported them, so that a checked box is
   evidence and not bookkeeping.
3. As the Operator, I want the run's output and its finish summary to
   name an incomplete ticket and the boxes it left open, so that I see
   at once what is blocked and why without opening every file.
4. As the Operator, I want an incomplete ticket's dependents to stay
   blocked, so that a production step never runs after a staging check
   that did not pass.
5. As the Operator, I want an incomplete ticket's next run to continue
   from its branch, so that its agent reads what the last run wrote
   and never repeats a sign-up or a delete.
6. As the Operator, I want this without passing a special
   `--test-cmd`, so that forgetting a flag cannot mark a blocked
   ticket done.
7. As the Operator running outside a git repo, I want the test
   command run as a gate before a ticket is marked done, as it is in a
   git repo, so that the two modes agree on what done means.
8. As an agent working a ticket, I want my prompt to say that a box I
   leave unchecked keeps the ticket open, so that leaving a box open
   is the honest way to report a blocker.

## Implementation Decisions

### What done means

- A box counts as checked when it is `[x]` in the ticket file the run
  produced, or the agent printed it as a completed item (the existing
  `[x] <item text>` output that `checkItems` applies). Boxes inside
  fenced code blocks are ignored, as `checkAllItems` ignores them
  today.
- A ticket with no boxes has none open.
- `markDone` stops ticking boxes. It only sets the status line, and it
  is only reached once no box is open. `checkAllItems` goes away with
  it.
- The existing `markDone` test that asserts every remaining item gets
  checked asserted the bug, so it is replaced by one asserting
  `markDone` leaves the boxes as they are.

### The done gate in a git repo (`runWavesIsolated`)

- After the test gate passes in the ticket's worktree, redeye reads
  the ticket file in that worktree, applies the items the agent
  reported, and looks for an open box. This runs before adversarial
  review, so an incomplete ticket spends no review.
- If a box is open, the attempt is an incomplete outcome: a new
  failure reason beside `exit`, `tests`, `install` and `review`, with
  its own progress note (`incomplete`). The branch is not merged and
  is kept, the ticket stays `ready-for-agent`, and it joins the run's
  failed set so its dependents stay blocked, the same way a failing
  test gate is handled today.
- An incomplete outcome is not retried within the run. The agent ran
  to a clean exit and said what it could not do; a retry re-reads the
  same precondition and, for a live check, can repeat a side effect.
  The next run continues the kept branch.
- The run's output and the finish summary name each incomplete
  ticket and list its open boxes by their text.
- Every path that leads to `markDone` passes this gate, including the
  merge-conflict respawn: a respawned agent's work is checked for open
  boxes after its test gate, as the first attempt's was.
- The items the agent reported are still written into the base
  checkout's ticket file for an incomplete ticket, as `checkItems`
  does for a failed one today, so the file shows what was reported.

### The done gate outside a git repo (`runWaves`)

- `runWaves` runs the test command in the project directory after an
  agent exits 0 and before `markDone`, through the same gate
  `runWavesIsolated` uses, with the same per-ticket test log. A failing
  test command leaves the ticket `ready-for-agent` and in the failed
  set.
- It then applies the open-box check to the ticket file. An open box
  is the same incomplete outcome as above.
- An empty test command is still no gate, in both modes. The open-box
  check runs either way.

### The agent's prompt

- The test-gate rule in the ticket prompt says that any checklist item
  left unchecked keeps the ticket open and unmerged, beside its
  existing line about the test command. The integrity rule (leave an
  item unchecked if it cannot be completed honestly) stays.

### Docs

- The README's "How It Works" says a ticket is marked `done` only when
  its test gate passes and no box is open, and that an incomplete
  ticket keeps its branch for the next run. The `CHANGELOG` notes the
  change of behavior: a ticket that used to go `done` with boxes
  ticked by redeye now stays `ready-for-agent`.

## Testing Decisions

- A good test drives a run the way the Operator does, on a temporary
  repo with ticket files and a mock agent, and checks what the
  Operator sees: the ticket file's status line and boxes, whether the
  branch merged, the progress file, and what the run returned. It does
  not call the open-box check or `markDone` directly, except for the
  one unit test that pins `markDone` leaving boxes alone.
- The main seam is `runWavesIsolated` on a temporary git repo, with
  prior art in the integration test "failing test command keeps the
  ticket ready-for-agent" and the mock agents under `test/`. Cases:
  - an agent that commits and exits 0 but ticks nothing, on a ticket
    with two boxes, leaves the ticket `ready-for-agent` with both boxes
    open, its branch unmerged and kept, and the run not all done;
  - an agent that reports one of two boxes leaves the reported box
    checked, the other open, and the ticket `ready-for-agent`;
  - an agent that ticks every box in the ticket file, or reports every
    item, gets the ticket `done` and merged, with no box redeye ticked
    on its own;
  - a ticket with no boxes and a passing test command is `done`;
  - a ticket blocked by an incomplete ticket never runs in that run;
  - with an empty test command, a ticket with an open box is still
    not `done`;
  - an incomplete ticket is not retried with `--retries` above 0.
- The second seam is `runWaves` outside a git repo, with prior art in
  the `runWaves` tests in the display tests: a failing test command
  keeps the ticket `ready-for-agent`, and an open box keeps it
  `ready-for-agent` with a passing test command.
- The finish summary naming the incomplete ticket and its open boxes
  is checked through the run's display output, as the existing finish
  summary tests do.
- Existing tests whose fixtures have no boxes keep passing unchanged:
  their tickets have none open.

## Out of Scope

- Telling a blocked ticket apart from one the agent ran out of turns
  on. Both leave boxes open and both stay `ready-for-agent`; the
  ticket's comments and the run's notes file say which.
- A new status such as `blocked`. The ticket stays `ready-for-agent`,
  which is what the Operator already reopens tickets to.
- Repairing tickets in other repos that went `done` falsely. pds's
  `knitting-party-go-live` spec already reopened its own.
- Checking that a ticked box is true. redeye trusts the agent's ticks
  and reports, and the integrity rule in the prompt covers honesty.
- Adversarial review's own findings checklist, which has its own
  rules for who closes a finding.

## Further Notes

- pds's `knitting-party-go-live` spec says the false `done`s came from
  the non-isolated mode (`runWaves`). That is not what ran: pds is a
  git repo, so redeye took `runWavesIsolated`, and its test gate ran
  (each ticket has a `.test.log` in the launch spec's `logs/`). The
  open-box `--test-cmd` from the launch spec would have failed 04's
  branch, which still had open boxes, so those runs most likely used
  the default `npm test`. Either way the cause is `markDone` ticking
  the boxes and a gate that says nothing about them.
- Until this ships, a run of live-check tickets needs the open-box
  `--test-cmd` on every invocation, and a check afterwards that no
  ticket went `done` with a last commit saying it was blocked.
