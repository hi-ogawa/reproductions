import fc from 'fast-check'
import { differs, oracleProperty, pass } from '@tanstack/oracles'
import { TaskBoard } from './task-board.js'

type Op =
  | { kind: 'add'; id: string; priority: number }
  | { kind: 'complete'; id: string }
  | { kind: 'reopen'; id: string }
  | { kind: 'setPriority'; id: string; priority: number }
  | { kind: 'topOpen'; limit: number }

const idArb = fc.constantFrom('a', 'b', 'c', 'd', 'e')
const priorityArb = fc.integer({ min: 0, max: 5 })

const opArb: fc.Arbitrary<Op> = fc.oneof(
  fc.record({ kind: fc.constant('add' as const), id: idArb, priority: priorityArb }),
  fc.record({ kind: fc.constant('complete' as const), id: idArb }),
  fc.record({ kind: fc.constant('reopen' as const), id: idArb }),
  fc.record({ kind: fc.constant('setPriority' as const), id: idArb, priority: priorityArb }),
  fc.record({ kind: fc.constant('topOpen' as const), limit: fc.integer({ min: -1, max: 6 }) }),
)

// Independent reference model: recomputes from scratch on a plain object, no caching.
function runModel(ops: ReadonlyArray<Op>): Array<Array<string>> {
  const store = new Map<string, { id: string; priority: number; completed: boolean }>()
  const outputs: Array<Array<string>> = []

  for (const op of ops) {
    if (op.kind === 'add') {
      store.set(op.id, { id: op.id, priority: op.priority, completed: false })
    } else if (op.kind === 'complete') {
      const t = store.get(op.id)
      if (t) t.completed = true
    } else if (op.kind === 'reopen') {
      const t = store.get(op.id)
      if (t) t.completed = false
    } else if (op.kind === 'setPriority') {
      const t = store.get(op.id)
      if (t) t.priority = op.priority
    } else {
      const open = [...store.values()].filter((t) => !t.completed)
      open.sort((a, b) => {
        if (b.priority !== a.priority) return b.priority - a.priority
        return a.id.localeCompare(b.id)
      })
      outputs.push(open.slice(0, Math.max(0, op.limit)).map((t) => t.id))
    }
  }

  return outputs
}

oracleProperty({
  id: 'task-board-top-open',
  owns: ['src/task-board.ts'],
  law: {
    statement:
      'topOpen(limit) returns up to max(0, limit) open task ids ordered by descending priority, then ascending id.',
    authority: 'Demo spec for TaskBoard',
    limits: 'Does not test persistence, concurrency, or non-ASCII id collation.',
  },
  histories: {
    arbitrary: fc.array(opArb, { minLength: 1, maxLength: 30 }),
    runs: 50,
    fixedSeeds: [42],
    states: ['tie-break-at-cutoff', 'reopen-restores-task'],
    constructed: [
      {
        name: 'tie-break-at-cutoff',
        enters: ['tie-break-at-cutoff'],
        build: (base) => [
          ...base.slice(0, 27),
          { kind: 'add', id: 'b', priority: 5 },
          { kind: 'add', id: 'a', priority: 5 },
          { kind: 'topOpen', limit: 1 },
        ],
      },
      {
        name: 'reopen-restores-task',
        enters: ['reopen-restores-task'],
        build: () => [
          { kind: 'add', id: 'a', priority: 5 },
          { kind: 'complete', id: 'a' },
          { kind: 'topOpen', limit: 5 },
          { kind: 'reopen', id: 'a' },
          { kind: 'topOpen', limit: 5 },
        ],
      },
    ],
  },
  model: (ops) => runModel(ops),
  driver: (ops, observe) => {
    const board = new TaskBoard()
    const outputs: Array<Array<string>> = []
    let sawCompleted = false

    for (const op of ops) {
      if (op.kind === 'add') {
        board.add(op.id, op.priority)
      } else if (op.kind === 'complete') {
        board.complete(op.id)
        sawCompleted = true
      } else if (op.kind === 'reopen') {
        board.reopen(op.id)
        if (sawCompleted) observe('reach', 'reopen-restores-task')
      } else if (op.kind === 'setPriority') {
        board.setPriority(op.id, op.priority)
      } else {
        const res = board.topOpen(op.limit)
        if (op.limit === 1 && res.length === 1) {
          observe('reach', 'tie-break-at-cutoff')
        }
        outputs.push(res)
      }
    }

    observe('outputs', outputs)
  },
  check: (_ops, observations, expected) => {
    const actual = observations.find((o) => o.checkpoint === 'outputs')?.value
    return differs('outputs', 'top-open-ordering', actual, expected) ?? pass
  },
  calibrations: [
    {
      name: 'reversed-tie-break-rejected',
      law: 'top-open-ordering',
      history: { constructed: 'tie-break-at-cutoff' },
      corrupt: (trace) =>
        trace.map((obs) => {
          if (obs.checkpoint !== 'outputs') return obs
          const rows = obs.value as Array<Array<string>>
          const next = rows.slice()
          next[next.length - 1] = ['b'] // wrong tie-break winner (should be 'a')
          return { ...obs, value: next }
        }),
    },
  ],
})
