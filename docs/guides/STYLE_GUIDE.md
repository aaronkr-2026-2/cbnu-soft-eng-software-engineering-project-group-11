# FiLog — Style guide

These rules describe how FiLog's code is already written. The linter and type checker enforce part of them; the rest are checked in review.

## Tools that enforce style

| Tool | Config | Command |
| --- | --- | --- |
| ESLint (Expo flat config, React and React Hooks rules) | [`eslint.config.js`](../../eslint.config.js) | `npm run lint` |
| TypeScript, `strict: true` | [`tsconfig.json`](../../tsconfig.json) | `npm run typecheck` |
| CI runs both on every push | [`ci.yml`](../../.github/workflows/ci.yml) | — |

Lint exceptions are allowed only per file, with a comment saying why (see the Reanimated and modal exceptions in `eslint.config.js`). Never turn a rule off globally.

## Folders

Every feature uses the same folders: `components/`, `hooks/`, `store/`, `data/`, `services/`, `utils/`, `styles/`, `__tests__/`. What goes where is in [CODE_MAP.md](../CODE_MAP.md#3-features-srcfeaturesname). Screens live in `app/`; a screen file that only re-exports a feature component is fine.

## Naming

| Kind | Style | Example |
| --- | --- | --- |
| Component file and component | PascalCase `.tsx` | `RollCard.tsx`, `export function RollCard` |
| Hook | `use` + camelCase | `useRolls.ts`, `useResolvedPhoto` |
| Store | camelCase + `Store`, hook `use…Store` | `rollStore.ts`, `useRollStore` |
| Service | PascalCase + `Service` for objects | `PhotoImportService.ts` (a few older ones are camelCase: `cloudSync.ts`) |
| Pure util | camelCase verb or noun | `filterRolls.ts`, `rollStats.ts` |
| Style file | kebab-case `.styles.ts`, factory `create…Styles` | `roll-form.styles.ts`, `createRollFormStyles` |
| Test | `*.test.cjs` in `__tests__/` next to the code | `browseRolls.test.cjs` |
| Types | PascalCase, prefer `type` over `interface` | `type Roll = { … }` |
| Storage keys | `filmer.<name>.v<n>` | `filmer.rolls.v1` (never rename: existing users' data) |

## TypeScript

- No `any` (there are none in `app/` and `src/`). Use `unknown` and check the shape, as `validateRollArchive` does.
- Model "it can fail in an expected way" as a status union, not an exception:
  ```ts
  type PhotoPickResult =
    | { status: 'cancelled' }
    | { status: 'permission-denied' }
    | { photos: PhotoReference[]; status: 'selected'; failedCount?: number };
  ```
- Prefer `import type` for type-only imports.
- Optional fields use `?`; remove empty strings before saving (`lab.trim() || undefined`).

## React and state

- Components select only the state they use: `useRollStore((s) => s.createRoll)`. Reading a whole store is acceptable only for small form stores (`useNewRollDraftStore()`), and a selector must never build a new object on each render (that caused the 1.1.0 custom-film crash).
- Never mutate state. Build new objects with spread, `map` and `filter`.
- Store actions write to disk first, then publish (`save()` in `rollStore.ts`).
- Logic that can be pure goes in `utils/` and gets a test. Components stay thin.
- Gesture code runs as worklets; call JavaScript back with `scheduleOnRN`.

## Styling

- UI colors come from the theme, never hard-coded. Styles come from a factory that takes theme colors:
  ```ts
  export const createRollFormStyles = (colors: ThemeColors) => StyleSheet.create({ … });
  const styles = useThemedStyles(createRollFormStyles);
  ```
- Fixed colors are allowed only where the color must not follow light/dark mode: overlays drawn on photos, the black crop screen and the exported contact sheet (8 component files today, for example `ImageCropModal.tsx`).
- Spacing, radii and font sizes come from `src/constants/theme.ts`.
- Touch targets are at least 44 pt high.

## Text and accessibility

- No user-visible string in code: add a key to `src/i18n/translations.ts` in **English, Vietnamese and Korean** and use `t('key')`.
- Every icon-only button has `accessibilityRole` and `accessibilityLabel`.

## Comments

- Explain **why**, not what: `// Commit before publishing so failed imports can roll back their owned files.`
- No commented-out code.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`, plus `release: <version> build <n> …` for App Store builds. One task per commit.
