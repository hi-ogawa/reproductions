# Oracle check report

Run 4078c2c739f2. Inputs: 1 source files, 1 oracle files, 0 ordinary test files, 0 authored mutants, seed (none), pool threads.

41 mutants (0 authored). 22 killed by a law on a reproducible route, 9 crashed production, **19 gaps**.

## Baseline

```text
oracle-gaps: baseline pass src/task-board.oracle.test.ts: 12 tests
oracle-gaps: baseline all 1 oracle file pass
```

## How to use this report

A gap is evidence that the oracle cannot see some difference in production. It does not say which model rule to add. For each gap:

1. State the law it reveals: one that is missing, misstated, or not enforced. Several gaps often reveal one law.
2. Name the law's authority: a contract document and section, or a maintainer decision.
3. Re-plan the oracle around that law: its grammar or domain, model, observations, or comparison. Do not patch the line, except dead code, whose gap says to remove the code.
4. Run the check again.

Rerun one mutant with `--only <id>`.

## Gaps

### fn <module> (src/task-board.ts)

- **not-observed**, line 14: ` true ` → ` false `
  - Key: ` src/task-board.ts#<module>:bool-flip:private dirty = true `; rerun: `--only task-board.ts:M1`
  - Observe the value this code changes in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts

### fn TaskBoard.add (src/task-board.ts)

- **not-distinguished**, line 18: ` completed: false ` → `  `
  - Key: ` src/task-board.ts#TaskBoard.add:field-drop:this . tasks . set ( id , { id , priority , completed : false } )~3 `; rerun: `--only task-board.ts:M5`
  - Add an owner history that reads the property dropped on line 18, so that its absence changes an asserted result, and assert on the result.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts

### fn TaskBoard.complete (src/task-board.ts)

- **crashed**, line 24: ` !task || task.completed ` → ` false `
  - Key: ` src/task-board.ts#TaskBoard.complete:if-false:if ( ! task || task . completed ) return `; rerun: `--only task-board.ts:M10`
  - Production threw `TypeError: Cannot set properties of undefined (setting 'completed')` in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
  - Detail: TypeError: Cannot set properties of undefined (setting 'completed')
- **crashed**, line 24: ` || ` → ` && `
  - Key: ` src/task-board.ts#TaskBoard.complete:binary-swap:if ( ! task || task . completed ) return `; rerun: `--only task-board.ts:M11`
  - Production threw `TypeError: Cannot read properties of undefined (reading 'completed')` in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
  - Detail: TypeError: Cannot read properties of undefined (reading 'completed')

### fn TaskBoard.reopen (src/task-board.ts)

- **crashed**, line 31: ` !task || !task.completed ` → ` false `
  - Key: ` src/task-board.ts#TaskBoard.reopen:if-false:if ( ! task || ! task . completed ) return `; rerun: `--only task-board.ts:M17`
  - Production threw `TypeError: Cannot set properties of undefined (setting 'completed')` in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
  - Detail: TypeError: Cannot set properties of undefined (setting 'completed')
- **crashed**, line 31: ` || ` → ` && `
  - Key: ` src/task-board.ts#TaskBoard.reopen:binary-swap:if ( ! task || ! task . completed ) return `; rerun: `--only task-board.ts:M18`
  - Production threw `TypeError: Cannot read properties of undefined (reading 'completed')` in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
  - Detail: TypeError: Cannot read properties of undefined (reading 'completed')

### fn TaskBoard.setPriority (src/task-board.ts)

- **not-distinguished**, line 37: ` this.tasks.get(id) ` → ` undefined `
  - Key: ` src/task-board.ts#TaskBoard.setPriority:value-undefined:const task = this . tasks . get ( id ) `; rerun: `--only task-board.ts:M23`
  - Add an owner history where the call on line 37 returns a value that changes an asserted result when it is `undefined`, and assert on the result.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
- **not-observed**, line 38: ` !task || task.priority === priority ` → ` true `
  - Key: ` src/task-board.ts#TaskBoard.setPriority:if-true:if ( ! task || task . priority === priority ) return `; rerun: `--only task-board.ts:M24`
  - Observe the value this code changes in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
- **crashed**, line 38: ` !task || task.priority === priority ` → ` false `
  - Key: ` src/task-board.ts#TaskBoard.setPriority:if-false:if ( ! task || task . priority === priority ) return `; rerun: `--only task-board.ts:M25`
  - Production threw `TypeError: Cannot set properties of undefined (setting 'priority')` in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
  - Detail: TypeError: Cannot set properties of undefined (setting 'priority')
- **crashed**, line 38: ` || ` → ` && `
  - Key: ` src/task-board.ts#TaskBoard.setPriority:binary-swap:if ( ! task || task . priority === priority ) return `; rerun: `--only task-board.ts:M26`
  - Production threw `TypeError: Cannot read properties of undefined (reading 'priority')` in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
  - Detail: TypeError: Cannot read properties of undefined (reading 'priority')
- **crashed**, line 38: ` ! ` → `  `
  - Key: ` src/task-board.ts#TaskBoard.setPriority:drop-not:if ( ! task || task . priority === priority ) return `; rerun: `--only task-board.ts:M27`
  - Production threw `TypeError: Cannot read properties of undefined (reading 'priority')` in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
  - Detail: TypeError: Cannot read properties of undefined (reading 'priority')
- **not-observed**, line 38: ` === ` → ` !== `
  - Key: ` src/task-board.ts#TaskBoard.setPriority:binary-swap:if ( ! task || task . priority === priority ) return~2 `; rerun: `--only task-board.ts:M28`
  - Observe the value this code changes in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
- **not-observed**, line 40: ` true ` → ` false `
  - Key: ` src/task-board.ts#TaskBoard.setPriority:bool-flip:this . dirty = true `; rerun: `--only task-board.ts:M29`
  - Observe the value this code changes in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`, and assert on it. Where the mutated code computes the same result as the original, add a history where it computes something different.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts

### fn TaskBoard.topOpen (src/task-board.ts)

- **extra-work**, line 44: ` this.dirty ` → ` true `
  - Key: ` src/task-board.ts#TaskBoard.topOpen:if-true:if ( this . dirty ) { this . cachedOpen = [ ... this . tasks . values ( ) ] . filter ( ( t ) => ! t . completed ) . sort ( ( a , b ) => b . priority !== a . priority ? b . priority - a . priority : a . id < b . id ? - 1 : a . id > b . id ? 1 : 0 , ) . map ( ( t ) => t . id ) this . dirty = false } `; rerun: `--only task-board.ts:M30`
  - Declare `work: { ratio: 1.02 }` on the `oracleProperty` that registers `task-board-top-open > fixed seed 42: tie-break-at-cutoff`, so that its work bound rejects this mutant: there it changed no observation, and its work rose from 336 to 345 site evaluations (1.027× the unmodified run's).
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
- **crashed**, line 45: ` [...this.tasks.values()] .filter((t) => !t.completed) .so... ` → ` undefined `
  - Key: ` src/task-board.ts#TaskBoard.topOpen:value-undefined:this . cachedOpen = [ ... this . tasks . values ( ) ] . filter ( ( t ) => ! t . completed ) . sort ( ( a , b ) => b . priority !== a . priority ? b . priority - a . priority : a . id < b . id ? - 1 : a . id > b . id ? 1 : 0 , ) . map ( ( t ) => t . id ) `; rerun: `--only task-board.ts:M32`
  - Production threw `TypeError: Cannot read properties of undefined (reading 'slice')` in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
  - Detail: TypeError: Cannot read properties of undefined (reading 'slice')
- **crashed**, line 45: ` this.tasks.values() ` → ` undefined `
  - Key: ` src/task-board.ts#TaskBoard.topOpen:value-undefined:this . cachedOpen = [ ... this . tasks . values ( ) ] . filter ( ( t ) => ! t . completed ) . sort ( ( a , b ) => b . priority !== a . priority ? b . priority - a . priority : a . id < b . id ? - 1 : a . id > b . id ? 1 : 0 , ) . map ( ( t ) => t . id )~2 `; rerun: `--only task-board.ts:M33`
  - Production threw `TypeError: globalThis.__oracleGaps.v is not a function or its return value is not iterable` in `task-board-top-open > fixed seed 42: tie-break-at-cutoff`; record the error as an observation in the driver, and state the law that decides this input's outcome.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
  - Detail: TypeError: globalThis.__oracleGaps.v is not a function or its return value is not iterable
- **not-infected**, line 50: ` < ` → ` <= `
  - Key: ` src/task-board.ts#TaskBoard.topOpen:binary-swap:this . cachedOpen = [ ... this . tasks . values ( ) ] . filter ( ( t ) => ! t . completed ) . sort ( ( a , b ) => b . priority !== a . priority ? b . priority - a . priority : a . id < b . id ? - 1 : a . id > b . id ? 1 : 0 , ) . map ( ( t ) => t . id )~2 `; rerun: `--only task-board.ts:M36`
  - Add a history whose operands are equal, where `<` and `<=` disagree. Operands seen: ` "a" ` and ` "b" `; ` "d" ` and ` "a" `; ` "b" ` and ` "a" `.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
- **not-infected**, line 52: ` > ` → ` >= `
  - Key: ` src/task-board.ts#TaskBoard.topOpen:binary-swap:this . cachedOpen = [ ... this . tasks . values ( ) ] . filter ( ( t ) => ! t . completed ) . sort ( ( a , b ) => b . priority !== a . priority ? b . priority - a . priority : a . id < b . id ? - 1 : a . id > b . id ? 1 : 0 , ) . map ( ( t ) => t . id )~3 `; rerun: `--only task-board.ts:M37`
  - Add a history whose operands are equal, where `>` and `>=` disagree. Operands seen: ` "b" ` and ` "a" `; ` "d" ` and ` "a" `.
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts
- **extra-work**, line 57: ` false ` → ` true `
  - Key: ` src/task-board.ts#TaskBoard.topOpen:bool-flip:this . dirty = false `; rerun: `--only task-board.ts:M38`
  - Declare `work: { ratio: 1.02 }` on the `oracleProperty` that registers `task-board-top-open > fixed seed 42: tie-break-at-cutoff`, so that its work bound rejects this mutant: there it changed no observation, and its work rose from 336 to 345 site evaluations (1.027× the unmodified run's).
  - Owners: /Users/hogawa/code/personal/reproductions/tanstack-oracles/src/task-board.oracle.test.ts

## First law to reject, by law

Each count credits only the first law that rejected a history: a later law on the same history is not checked. To test a law with no count, add a history that varies the input the law judges, and run the check again.

| Law | Mutants it rejected first |
|---|---|
| top-open-ordering | 22 |