# DEMO-TODO — Simple To-Do App (Agent Pipeline Test)

## Why this exists
This is a demo project to prove the multi-agent pipeline works end to end:
requirements → plan → tickets → parallel developer agents → PRs → review → deploy → automated testing.

It is intentionally simple. No database, no auth, no backend. Just a single-page to-do app.

## Tech stack
| Item | Requirement |
|---|---|
| Runtime | Node.js 22 LTS. Add `.nvmrc` containing `22`. |
| Package manager | pnpm (latest). Commit `pnpm-lock.yaml` only. |
| Framework | Next.js 15 (App Router), TypeScript strict mode. |
| Styling | Tailwind CSS v4. |
| UI components | shadcn/ui: Button, Input, Card, Checkbox, Sonner (toast). Icons from lucide-react. |
| Testing | Vitest + React Testing Library (unit), Playwright (end-to-end). |
| Linting | ESLint (Next.js config). |

## Scope
**In scope:** A single page at `/` with a to-do list.
**Out of scope:** Database, backend API, auth, multiple pages, PWA.

## Features

### 1. Add a task
- Text input and an "Add" button.
- Pressing Enter also adds the task.
- Empty input shows a toast error ("Task cannot be empty").
- New tasks appear at the top of the list.

### 2. Display tasks
- Each task shows: checkbox, task text, delete button.
- Tasks are stored in browser `localStorage` so they survive page refresh.
- If there are no tasks, show a friendly empty state ("No tasks yet. Add one above!").

### 3. Complete a task
- Clicking the checkbox toggles the task between done and not done.
- Done tasks get a strikethrough and muted text color.

### 4. Delete a task
- Clicking the delete icon removes the task.
- Show a toast confirmation ("Task deleted").

### 5. Task count
- Below the input, show: "X tasks remaining" (count of incomplete tasks).

### 6. Filter tasks
- Three filter buttons: All, Active, Completed.
- Default is "All".
- Active shows only incomplete tasks; Completed shows only done tasks.

### 7. Clear completed
- A "Clear completed" button that removes all done tasks at once.
- Only visible when there is at least one completed task.
- Show a toast ("Cleared X tasks").

## Design
- Primary color: dark teal `#024860` (same as Smart Healthcare, defined as theme tokens).
- Clean, centered layout. Max width 600px. Rounded cards, subtle shadows.
- Mobile-first. Must work at 360px and 768px with no horizontal scroll.
- Meet WCAG 2.2 AA: contrast, focus rings, semantic HTML, keyboard navigation.
- Respect `prefers-reduced-motion`.

## Responsiveness testing
Test at these widths (Playwright screenshots):
1. 360px (small mobile)
2. 390px (iPhone)
3. 414px (large mobile)
4. 768px (tablet)
5. 1024px (small desktop)
6. 1280px (desktop)
7. 1440px (large desktop)
8. 1920px (full HD)

No horizontal scrolling at any width.

## Acceptance criteria
1. `pnpm install` and `pnpm dev` work on Node.js 22.
2. `pnpm lint`, `pnpm test` and `pnpm build` all pass.
3. Tasks can be added, completed, deleted and filtered.
4. Tasks persist in `localStorage` across page refresh.
5. Empty state shows when there are no tasks.
6. Task count updates correctly.
7. "Clear completed" removes all done tasks.
8. Toast notifications appear for add-error, delete and clear actions.
9. No horizontal scrolling at any of the 8 test widths.
10. Keyboard navigation works (tab through controls, Enter to add).
11. The page meets WCAG 2.2 AA (axe via Playwright, no serious issues).
12. The primary color `#024860` is applied through theme tokens, not hardcoded in components.
