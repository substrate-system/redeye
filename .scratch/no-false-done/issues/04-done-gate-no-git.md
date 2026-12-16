# 04: The same done gate outside a git repo

**What to build:** Outside a git repo, a ticket is `done` only when the
test command passed and no box is open, as in a git repo. `runWaves`
runs the test command in the project directory after an agent exits 0
and before `markDone`, through the same gate `runWavesIsolated` uses,
with the same per-ticket test log. A failing test command leaves the
ticket `ready-for-agent` and in the failed set. The open-box check then
applies, and an open box is the same incomplete outcome as in 01. An
empty test command is still no gate; the open-box check runs either way.

**Blocked by:** 01

**Touches:** `src/orchestrator.ts` (`runWaves`, `runTestGate`, the
shared open-box check from 01), the `runWaves` tests in
`test/display.test.ts`.

**Status:** ready-for-agent

- [ ] Outside a git repo, a failing test command keeps the ticket
  `ready-for-agent` and the run not all done
- [ ] Outside a git repo, an open box keeps the ticket
  `ready-for-agent` with a passing test command
- [ ] Outside a git repo, with an empty test command, an open box still
  keeps the ticket `ready-for-agent`
- [ ] The test command's output is written to the per-ticket test log
- [ ] Outside a git repo, a ticket whose boxes are all checked and whose
  test command passes is `done`
