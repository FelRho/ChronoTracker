## Project rules
- App lives in `frontend/` (`src/` is the React Router `appDirectory`).
- Stack: Vite + React 19 + TypeScript; function components only (no class components or PropTypes). Respect `verbatimModuleSyntax` and `erasableSyntaxOnly` (use `import type`; avoid TS `enum` and parameter properties).
- Styling & UI: Tailwind CSS v4 (`@tailwindcss/vite`), Skeleton UI v5 (`cerberus` theme in `src/index.css` and `src/root.tsx`), and `lucide-react` icons.
- Routing: React Router Framework mode (`@react-router/dev`, `ssr: false` SPA mode). Register routes in `frontend/src/routes.ts` via `@react-router/dev/routes` (`index`, `route`, `layout`), place route modules in `frontend/src/routes/` (with `frontend/src/root.tsx` as root layout), import runtime APIs (`Link`, `Outlet`, etc.) from `react-router`, use generated `./+types/*` route types, and use `clientLoader`/`clientAction` instead of SSR `loader`/`action`.
- State: immutable updates (`map`/`filter`/spread); derive counts and filters during render.
- No API keys, credentials, or personal data anywhere in the repo or ZIP.
- Add short comments explaining non-obvious domain logic (e.g., lug-width matching, drift math).
- Verification (run in `frontend/`): `npm run typecheck`, `npm run lint`, and `npm run build`.
