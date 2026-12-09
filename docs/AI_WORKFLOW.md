# How AI-generated code is controlled in FiLog

FiLog is developed by me, with an AI coding assistant as a tool. These checks keep me in control of what goes into the app.

| Step | Control | Where |
| --- | --- | --- |
| 1. Plan | The AI explains its plan before editing; I approve or change it | `CLAUDE.md` |
| 2. Scope | One task per change; native code, dependencies and iCloud settings need my approval | `CLAUDE.md` |
| 3. Test | Logic lives in pure utils with unit tests; `npm test` must pass (280 tests on 2026-12-09) | `src/**/__tests__/` |
| 4. CI | GitHub Actions runs the tests on every push and pull request | `.github/workflows/ci.yml` |
| 5. Device check | I test every UI change on a real iPhone and through TestFlight before release | `docs/qa/` |
| 6. Record | Every AI session is logged: what the AI did, what I changed or rejected, how it was verified | `AI_LOG.md` |
| 7. Review | Changes go through pull requests and peer code review (planned by 2026-12-15) | GitHub |

## Examples of AI output I rejected
- An A–Z brand index on the film picker: it cluttered the list, so I reverted it in a separate commit (`98430c9`).
- A first App Store screenshot frame that looked like an Android phone: replaced with the iPhone frame.
- Enlarged film covers in the film list: I kept the compact layout because it is easier to scan.
