import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

const source = readFileSync(new URL('../src/utils/conquestTags.ts', import.meta.url), 'utf8')
const javascript = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText
const { getConquestTags } = await import(
  `data:text/javascript;base64,${Buffer.from(javascript).toString('base64')}`
)

const report = (overrides = {}) => ({
  id: '1234567890123456789',
  date: '2026-01-01T00:00:00Z',
  playerId: '9876543210123456789',
  activityId: '123',
  completed: true,
  duration: '00:20:00',
  ...overrides,
})

test('links Solo and Duo badges to separate qualifying clears, newest first', () => {
  const reports = [
    report({ playerCount: 1 }),
    report({ id: 'latest-solo', playerCount: 1, date: '2026-02-01T00:00:00Z' }),
    report({ id: 'duo', playerCount: 2 }),
    report({ id: 'incomplete', playerCount: 1, completed: false, date: '2026-03-01T00:00:00Z' }),
  ]
  const original = [...reports]
  assert.deepEqual(getConquestTags(5, reports), [
    { label: 'Solo', description: 'Completed with one player', reportId: 'latest-solo' },
    { label: 'Duo', description: 'Completed with exactly two players', reportId: 'duo' },
  ])
  assert.deepEqual(reports, original)
})

test('solo clears do not imply a duo clear and report IDs remain strings', () => {
  assert.deepEqual(
    getConquestTags(5, [report({ playerCount: 1 })]).map((tag) => tag.reportId),
    ['1234567890123456789'],
  )
})

test('unknown counts, larger teams, and incomplete runs receive no badges', () => {
  const counts = [undefined, null, 0, -1, 1.5, 3, 6]
  assert.deepEqual(
    getConquestTags(
      5,
      counts.map((playerCount) => report({ playerCount })),
    ),
    [],
  )
  assert.deepEqual(
    getConquestTags(
      5,
      [1, 2].map((playerCount) => report({ playerCount, completed: false })),
    ),
    [],
  )
  assert.deepEqual(getConquestTags(5, []), [])
})

test('other tabs never display Conquest badges', () => {
  for (const opTypeId of [undefined, 1, 2, 3, 4, 6]) {
    assert.deepEqual(
      getConquestTags(opTypeId, [report({ playerCount: 1 }), report({ playerCount: 2 })]),
      [],
    )
  }
})
