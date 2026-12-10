# ADR 0001: Local-first storage without a server

- **Status:** Accepted
- **Date:** 2026-09-22 (storage), 2026-10-22 (iCloud sync added)

## Context

FiLog stores roll details (film, camera, month, place, notes) and links to photos. The users are individual photographers; nobody shares rolls with other users. Early plans mentioned a SQL schema (`src/database/database.ts`) and a cloud backend with accounts.

A backend would mean running and paying for a server, an account system, a privacy policy covering personal data on my server, and an app that does not work offline.

## Decision

- Store all data on the device: each archive (rolls, films, cameras, settings) is one validated JSON document in the `expo-sqlite` key-value store (`filmer.rolls.v1` and so on).
- No developer server and no accounts.
- For backup and moving to a new iPhone, sync text metadata to the **user's own private CloudKit database**, off by default. Photos are not uploaded.

## Consequences

Good:
- Works fully offline; nothing to host, nothing to breach on my side.
- App Store privacy label is "Data Not Collected".
- Simple to test: repositories and merge logic are pure TypeScript.

Bad:
- Each save rewrites the whole archive (see the critique in [ARCHITECTURE.md](../ARCHITECTURE.md#critique)).
- Sync conflict handling had to be written by hand (field-level clocks and tombstones in `CloudSyncEngine.ts`).
- No web version and no sharing between users.
- The unused SQL schema file is left over from the first plan.

## Alternatives considered

| Option | Why not |
| --- | --- |
| Own backend (Node + PostgreSQL) with accounts | Cost, personal data on my server, offline breaks, more review work for Apple |
| Firebase / Supabase | Same privacy and account issues; a third party holds user data |
| SQL tables in SQLite | More schema and migration work than the data needs today; reconsider if archives grow large |
