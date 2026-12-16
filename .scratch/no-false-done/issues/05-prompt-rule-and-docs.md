# 05: The agent's prompt and the docs say an open box keeps the ticket open

**What to build:** The agent is told that a box it leaves unchecked
keeps the ticket open and unmerged, so leaving a box open is the honest
way to report a blocker. The README and CHANGELOG describe the new
meaning of `done`.

The test-gate rule in the ticket prompt gets that sentence beside its
existing line about the test command, for both the empty and the
non-empty test command. The integrity rule (leave an item unchecked if
it cannot be completed honestly) stays. The README's "How It Works"
says a ticket is marked `done` only when its test gate passes and no
box is open, and that an incomplete ticket keeps its branch for the next
run. The CHANGELOG notes the change of behavior: a ticket that used to
go `done` with boxes ticked by redeye now stays `ready-for-agent`.

**Blocked by:** 01, 03, 04

**Touches:** `src/rules.ts` (`testGateRule`), `README.md` ("How It
Works"), `CHANGELOG.md`, `test/orchestrator.test.ts` (the prompt tests).

**Status:** ready-for-agent

- [ ] The ticket prompt tells the agent that an unchecked item keeps the
  ticket open, with a test command and with none
- [ ] The merge prompt and the fix prompt that share the rule are not
  broken by the new line
- [ ] The README's "How It Works" describes the done gate and the kept
  branch of an incomplete ticket
- [ ] The CHANGELOG records the change of behavior
