# Working rules for AI assistants in FiLog

I am the developer and owner of FiLog. An AI assistant may write code, but every change follows these rules.

## Where to start
- `docs/HANDOFF.md`: current state, open items, what to do next.
- `docs/CODE_MAP.md`: where each part of the code lives.
- `docs/guides/STYLE_GUIDE.md`: naming, TypeScript, state and styling rules. Follow it.
- `docs/guides/RUN.md` and `docs/guides/TESTING.md`: how to run and test.
- `docs/README.md`: index of every document.

## Before changing code
- Read `docs/CODE_MAP.md` to find the files involved.
- Read the files you will change and explain the plan in 3–5 lines before editing.
- One task per change. Do not refactor or rename things the task does not need.
- Ask before adding a dependency, changing native code (`modules/`, `ios/`), app.json, entitlements or CloudKit.

## While changing code
- Keep logic in small pure functions under `src/features/<feature>/utils/` so it can be unit tested.
- Every new or changed util gets a test in a `__tests__/` folder next to it (`*.test.cjs`, run by `node --test`).
- Never remove or weaken an existing test to make it pass.

## Before saying a change is done
- Run `npm test` and report the pass/fail count. All tests must pass.
- Run `npm run lint` and `npm run typecheck` when TypeScript files changed.
- For UI changes, list what I must check by hand on an iPhone.

## After the change
- Add an entry to `AI_LOG.md`: date, what the AI did, what I changed or rejected and why, and how it was verified.
- Commit messages use Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
- The AI never commits, pushes or submits to App Store Connect without my explicit request.
