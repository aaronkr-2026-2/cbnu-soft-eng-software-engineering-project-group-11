# Tests

| Where | What |
| --- | --- |
| `tests/acceptance/` | **Acceptance tests**: one test per acceptance criterion of a user story, run through the real store and repository. [`sprint01.test.cjs`](acceptance/sprint01.test.cjs) covers PBI-01 and PBI-02 in [SPRINT_01.md](../docs/process/SPRINT_01.md). |
| `src/**/__tests__/` | **Unit and integration tests** next to the code they test (279 tests), for example `src/features/rolls/utils/__tests__/`. |

Run everything with `npm test` (286 tests). Details: [docs/guides/TESTING.md](../docs/guides/TESTING.md).
