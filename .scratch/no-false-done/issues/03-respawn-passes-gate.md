# 03: A merge-conflict respawn passes the open-box gate

**What to build:** When a merge conflict makes redeye respawn the
agent, the respawned agent's work is checked for open boxes after its
test gate, as the first attempt's was. A ticket that still has an open
box after the respawn is not merged and not marked `done`. It stays
`ready-for-agent`, keeps its branch, is reported as incomplete, and
stays in the failed set so its dependents stay blocked.

**Blocked by:** 01

**Touches:** `src/orchestrator.ts` (`respawnAndRetryMerge` and its call
site in `runWavesIsolated`), `test/integration.test.ts`,
`test/mock-agent-conflict.js` or a variant of it.

**Status:** ready-for-agent

- [ ] A conflict respawn whose agent leaves a box open leaves the ticket
  `ready-for-agent`, unmerged, with its branch kept
- [ ] A conflict respawn whose agent leaves every box checked still
  resolves, merges and marks the ticket `done`
- [ ] Redeye ticks no box on its own on the respawn path
