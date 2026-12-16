# 02: The run output names incomplete tickets and their open boxes

**What to build:** When a ticket is incomplete, the Operator sees at
once what is blocked and why. The line logged when the ticket is
declared incomplete, and the finish summary, name the ticket and list
each open box by its text, without the Operator opening the file.

**Blocked by:** 01

**Touches:** `src/orchestrator.ts` (the incomplete outcome carrying the
open box texts, `renderFinishSummary`, `explainOpen`, the log line in
`runWavesIsolated`), `test/orchestrator.test.ts` or
`test/display.test.ts` (the existing finish summary tests).

**Status:** ready-for-agent

- [ ] The finish summary of a run with an incomplete ticket names the
  ticket and lists each of its open boxes by text
- [ ] The log output during the run names the incomplete ticket and its
  open boxes
- [ ] A ticket that failed for another reason (tests, exit) does not
  list open boxes
- [ ] A run with no incomplete ticket has no such paragraph in its
  summary
