#!/usr/bin/env node
// Commits a change, then reports and ticks boxes as told by env:
//   MOCK_BOXES_REPORT  JSON array of item texts to print as
//                      `[x] <text>`
//   MOCK_BOXES_TICK    path (relative to the worktree) of a ticket
//                      file whose every `- [ ]` box is ticked and
//                      committed
//   MOCK_BOXES_LOG     file that gets one line appended per run
//   MOCK_BOXES_RESPAWN `untick`: when given the merge-conflict
//                      prompt, untick every box of the MOCK_BOXES_TICK
//                      file instead of ticking it
import { execSync } from 'node:child_process'
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

const GIT_ENV = {
    ...process.env,
    GIT_COMMITTER_NAME:'Mock Agent',
    GIT_COMMITTER_EMAIL:'mock@example.com',
    GIT_AUTHOR_NAME:'Mock Agent',
    GIT_AUTHOR_EMAIL:'mock@example.com',
}

const chunks = []
process.stdin.on('data', chunk => chunks.push(chunk))
process.stdin.on('end', () => {
    const prompt = Buffer.concat(chunks).toString('utf8')
    const untick = process.env.MOCK_BOXES_RESPAWN === 'untick' &&
        prompt.includes('resolving a merge conflict')
    if (process.env.MOCK_BOXES_LOG) {
        appendFileSync(process.env.MOCK_BOXES_LOG, 'run\n')
    }
    const report = JSON.parse(process.env.MOCK_BOXES_REPORT || '[]')
    for (const item of report) console.log(`[x] ${item}`)

    const files = []
    const filename = `mock-change-${randomUUID()}.txt`
    writeFileSync(join(process.cwd(), filename), String(Date.now()))
    files.push(filename)

    const tick = process.env.MOCK_BOXES_TICK
    if (tick) {
        const path = join(process.cwd(), tick)
        writeFileSync(
            path,
            untick ?
                readFileSync(path, 'utf8').replace(/\[x\]/g, '[ ]') :
                readFileSync(path, 'utf8').replace(/\[ \]/g, '[x]')
        )
        files.push(tick)
    }
    execSync(`git add ${files.join(' ')}`, {
        stdio:'ignore', env:GIT_ENV,
    })
    execSync('git commit -m "mock agent change" --no-verify', {
        stdio:'pipe', env:GIT_ENV,
    })
    process.exit(0)
})
