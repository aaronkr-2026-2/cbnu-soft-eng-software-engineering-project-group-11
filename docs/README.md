# FiLog documentation

New here? Start with **[HANDOFF.md](HANDOFF.md)** (current state and next steps), then **[guides/RUN.md](guides/RUN.md)** (run it).

## Start here

| Document | What it is |
| --- | --- |
| [HANDOFF.md](HANDOFF.md) | Current state, how to run, open items, what to do next |
| [CODE_MAP.md](CODE_MAP.md) | Where each part of the code lives and how the parts work together |
| [AI_WORKFLOW.md](AI_WORKFLOW.md) | How AI-generated code is controlled |
| [../CLAUDE.md](../CLAUDE.md) | Rules for AI agents working in this repo |
| [../AI_LOG.md](../AI_LOG.md) | Log of every AI-assisted change |

## Product (`product/`)

| Document | What it is |
| --- | --- |
| [VISION.md](product/VISION.md) | Pitch, problem, MVP, stack, team, vision |
| [PERSONAS.md](product/PERSONAS.md) | Three user personas |
| [USER_STORIES.md](product/USER_STORIES.md) | User stories with acceptance checks and status |

## Process (`process/`)

| Document | What it is |
| --- | --- |
| [SPRINT_01.md](process/SPRINT_01.md) | Sprint 01 backlog, goal, Definition of Done |

## Architecture (`architecture/`)

| Document | What it is |
| --- | --- |
| [ARCHITECTURE.md](architecture/ARCHITECTURE.md) | Diagram, layers, data flows, critique |
| [DEPLOYMENT.md](architecture/DEPLOYMENT.md) | Where it runs, how it updates, where settings live, release history |
| [MICROSERVICES.md](architecture/MICROSERVICES.md) | Why FiLog has no microservices |
| [adr/0001](architecture/adr/0001-local-first-storage-without-a-server.md) | Decision: local-first storage without a server |
| [adr/0002](architecture/adr/0002-link-photos-instead-of-copying.md) | Decision: link photos from Apple Photos instead of copying |
| [adr/0003](architecture/adr/0003-maintain-native-ios-project.md) | Decision: maintain the native iOS project by hand |
| [NATIVE_CONFIGURATION.md](NATIVE_CONFIGURATION.md) | Which native file owns which setting |
| [CLOUD_SYNC_PLAN.md](CLOUD_SYNC_PLAN.md) | iCloud sync design |

## API (`api/`)

| Document | What it is |
| --- | --- |
| [API.md](api/API.md) | Native bridge functions, CloudKit records, storage keys, URL scheme |

## Guides (`guides/`)

| Document | What it is |
| --- | --- |
| [RUN.md](guides/RUN.md) | Install, run on the Simulator or an iPhone, troubleshoot |
| [TESTING.md](guides/TESTING.md) | How tests work, what they cover, what is tested by hand |
| [STYLE_GUIDE.md](guides/STYLE_GUIDE.md) | Code style, naming, lint and type rules |

## Audits (`audits/`)

| Document | What it is |
| --- | --- |
| [SECURITY.md](audits/SECURITY.md) | Security audit, 2026-12-10 |
| [RELEASE_READINESS.md](audits/RELEASE_READINESS.md) | Release readiness reports, October 2026 (historical) |
| [APP_STORE_GAP_ANALYSIS.md](audits/APP_STORE_GAP_ANALYSIS.md) | App Store gap analysis, October 2026 (historical) |
| [PRE_RELEASE_AUDIT_2026-10-15.md](audits/PRE_RELEASE_AUDIT_2026-10-15.md) | Data-integrity audit (historical) |
| [REFERENCE_HARDENING_2026-10-15.md](audits/REFERENCE_HARDENING_2026-10-15.md) | Photo reference hardening (historical) |

## Release and App Store

| Document | What it is |
| --- | --- |
| [APP_STORE_LISTING.md](APP_STORE_LISTING.md) | Copy-ready App Store text in 3 languages, review notes |
| [FILOG_PUBLISH_PLAN.md](FILOG_PUBLISH_PLAN.md) | First publishing plan (1.0) |
| [FILOG_RELEASE_READINESS.md](FILOG_RELEASE_READINESS.md) | 1.0 readiness matrix |
| [PRIVACY_POLICY.md](PRIVACY_POLICY.md) | Privacy policy (published on GitHub Pages) |
| [SUPPORT.md](SUPPORT.md) | Support page (published on GitHub Pages) |

## QA records (`qa/`)

| Document | What it is |
| --- | --- |
| [CLOUD_SYNC_QA.md](CLOUD_SYNC_QA.md) | iCloud sync test procedure and results |
| [SETTINGS_QA.md](SETTINGS_QA.md) | Settings QA |
| [qa/storage-2026-10-22](qa/storage-2026-10-22/README.md) | Storage screen visual QA |
| [qa/startup-crash-2026-10-24](qa/startup-crash-2026-10-24/README.md) | Startup crash investigation |
| [qa/photo-performance](qa/photo-performance/README.md) | Photo loading performance ([10-24](qa/photo-performance/2026-10-24-followup.md), [10-27 foreground](qa/photo-performance/2026-10-27-foreground.md), [10-27 zoom](qa/photo-performance/2026-10-27-zoom-home.md)) |
| [qa/contact-sheet-appearance](qa/contact-sheet-appearance/README.md) | Contact sheet styles |

## Feature notes (next to the code)

| Document | What it is |
| --- | --- |
| [rolls/EDITING.md](../src/features/rolls/EDITING.md) | Roll editing rules |
| [photos/REFERENCE_MODE.md](../src/features/photos/REFERENCE_MODE.md) | How photos are linked from Apple Photos |
| [photos/SELECTION.md](../src/features/photos/SELECTION.md) | Photo selection gestures |
| [photos/COPY_IMPORT.md](../src/features/photos/COPY_IMPORT.md) | Old copy import (historical) |
| [contact-sheet/README.md](../src/features/contact-sheet/README.md) | Contact sheet feature |
| [location/README.md](../src/features/location/README.md) | Place search and geocoding |
| [films/data/README.md](../src/features/films/data/README.md) | How to add a film stock |

## Prompts and presentation

| Document | What it is |
| --- | --- |
| [FILM_COVER_PROMPT.md](FILM_COVER_PROMPT.md), [CAMERA_COVER_PROMPT.md](CAMERA_COVER_PROMPT.md) | Image prompts used for covers |
| [presentation/FiLog-Project-Report.pdf](presentation/FiLog-Project-Report.pdf) | Final presentation slides |
