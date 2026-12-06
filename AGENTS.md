# AGENTS.md

## What this is

`promise_mtd` is a zero-dependency Node.js library of promise helpers: sequential
cycles (`forEach`, `map`, `filter`, `find`, `reduce`, `transform`), their concurrency-limited
parallel versions (`*Parallel`, `pool`), plus `while_`, `all`, `retry`, `timeout`, `setImmediate`.
Runtime code is plain CommonJS ES2015+; types are hand-written in `index.d.ts`.

## Commands

| Task | Command |
|------|---------|
| Run tests | `make test` (jest, `bail: 1`) |
| Type-test the d.ts | `make test_types` (compile-only, `type-tests/`) |
| Typecheck example | `make typecheck` (`tsc --noEmit`) |
| Full check | `make ci` |
| Publish | `make publish` |

Always run `make ci` after changing `index.d.ts`, a runtime file, or a test.

## Layout

- `index.js` — entry point; just re-exports each `src/<method>/<method>.js`.
- `src/<method>/<method>.js` — runtime implementation, one file per method.
- `src/<method>/<method>.test.js` — Jest tests, colocated with the code.
- `index.d.ts` — hand-written public types, consumed via `types` in `package.json`.
- `type-tests/promise_mtd.test-d.ts` — compile-only type assertions using
  `Expect`/`Equal` plus `@ts-expect-error` for negative cases.

## Conventions

- CommonJS `module.exports = function (...)`; no ESM, no TypeScript in `src/`.
- Source files open with `'use strict';`.
- No build step — `index.js` and `index.d.ts` are the published artifact.
- Keep the library dependency-free. Do not add a runtime dependency.

## Reviewing changes

When reviewing a change (uncommitted, staged, a branch, or a PR), do this in order:

1. **Read the code the change touches, not just the diff.** Read the changed function,
   its callers, and the functions it calls. A change can break code it does not touch.
2. **Check every `*Parallel` file together.** They are near-copies; a fix in one often
   belongs in all six. Grep for the pattern being changed across `src/`.
3. **Verify ordering and races.** Parallel methods must preserve input order
   (`map`/`filter`/`transform`/`reduce`/`find`). Confirm `findParallel` returns the
   smallest matching index, not the first to resolve.
4. **Check typings.** For every signature touched in `index.d.ts`, confirm it stays sound:
   handler types, `reduce`'s two overloads, `all`/`Unwrap` behavior. Prefer `Promise`-returning
   handlers and reject the `@ts-expect-error` cases in `type-tests/`.
5. **Run `make ci`.** Tests must pass; type-tests must compile. Don't "fix" timing in tests —
   `setTimeout` is 100x faster under `jest-setup.js`.
6. **Prefer the smallest change.** Reuse the existing worker-pool pattern, stdlib, or an
   already-present helper before adding code. No new dependencies; the library is zero-dep.

Report findings as numbered issues grouped Must fix / Should fix / Nice to have, each with a
concrete failing case, not a style opinion.

## Things that are easy to break

- **Parallel worker loop**: all six `*Parallel` files use a shared `current` counter and a
  `next()` helper. End-of-array must be tested with `current < data.length`, never
  `current in data` (the `in` check silently drops every element after a sparse hole).
- **`findParallel` order**: it must return the first match in *input* order, so it tracks the
  smallest matching index, not the first to resolve. Don't reintroduce completion-order logic.
- **`all` object keys**: the result is built on `Object.create(null)` so a key named
  `__proto__` survives. Don't switch it back to a plain `{}`.
- **`reduce` typings**: two overloads in `index.d.ts` — without `initialValue` the accumulator
  type is the element type, with `initialValue` it is `Result`. Keep them both.
- **Tests time-scale**: `jest-setup.js` speeds up `setTimeout` by 100x. Timing-sensitive tests
  must assume that; don't "fix" the timings to real milliseconds.
- **`retry`**: `attempt` defaults to 2; the legacy `attemp` key was removed. State (`failed`)
  must stay per-call, and `fn` must be called with the wrapper's `this`.
