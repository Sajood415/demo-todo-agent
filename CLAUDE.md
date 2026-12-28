# Project rules for all agents

## Project
Demo To-Do App — a simple single-page to-do list to prove the multi-agent pipeline works
(requirements → plan → tickets → parallel agents → PRs → deploy → automated testing).

## Stack
- Runtime: Node.js 22 LTS (see `.nvmrc`)
- Package manager: pnpm only. Never use npm or yarn; never commit `package-lock.json` or `yarn.lock`.
- Framework: Next.js 15 (App Router), TypeScript strict mode, React Server Components by default
- Styling: Tailwind CSS v4
- UI: shadcn/ui components in `src/components/ui/`, icons from lucide-react
- Testing: Vitest + React Testing Library (unit), Playwright (end-to-end)
- Database: none (localStorage only)

## Commands
- Install: `pnpm install`
- Dev server: `pnpm dev`
- Build: `pnpm build`
- Lint: `pnpm lint`
- Unit tests: `pnpm test`
- E2E tests: `pnpm exec playwright test`
- Add a shadcn component: `pnpm dlx shadcn@latest add <component>`

## Project structure
- `src/app/` — routes, layout, metadata, `globals.css` (theme tokens)
- `src/components/` — to-do components
- `src/components/ui/` — shadcn components (generated; edit only when needed)
- `public/` — static assets
- `tests/unit/`, `tests/e2e/`

## Design rules
- Primary color is dark teal `#024860`. Use theme tokens (`bg-primary`, `text-primary`, etc.);
  never write hex color values inside components.
- Mobile-first; must work at 360, 390, 414, 768, 1024, 1280, 1440 and 1920 px with no horizontal scroll.
- Meet WCAG 2.2 AA; respect `prefers-reduced-motion`.

## Conventions
- Keep PRs small: one ticket = one PR. Only touch files the ticket needs.
- Before opening a PR, `pnpm lint`, `pnpm test` and `pnpm build` must pass.
- Never commit secrets. Secrets live in `.env` (git-ignored).

## Git workflow
- Epic branch: `epic/<EPIC-ID>` (for example `epic/DEMO-TODO`), created from `main`.
- Ticket branches: `ticket/<issue-number>-<short-slug>`, created from the epic branch.
- Ticket PRs target the epic branch. The epic branch is merged into `main` only after
  testing and explicit human approval.
- Agents never merge their own PRs and never push directly to `main`.
