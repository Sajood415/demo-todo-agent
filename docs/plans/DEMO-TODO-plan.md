# DEMO-TODO Implementation Plan

## Summary

This plan delivers a single-page to-do application at `/` built with Next.js 15 (App Router), TypeScript strict mode, Tailwind CSS v4, and shadcn/ui components. Data is persisted in browser localStorage with no backend. The app supports adding, completing, deleting, and filtering tasks, with toast notifications, a task counter, and a "Clear completed" action. The work is split into 9 small tickets across 4 parallel groups (sprints), starting with project scaffolding and ending with end-to-end tests and an accessibility audit. Every component uses theme tokens (never hardcoded hex values) with the primary color dark teal `#024860`.

## Assumptions and Open Questions

1. **Deployment target**: The requirements do not specify where the app will be deployed (Vercel, Netlify, etc.). We assume Vercel since it is the default for Next.js, but this does not affect any ticket. **Open question: Where will the app be deployed?**
2. **Task ID generation**: We will use `crypto.randomUUID()` for task IDs. All modern browsers support this.
3. **Toast library**: The requirements specify shadcn/ui Sonner (toast). We will install it via `pnpm dlx shadcn@latest add sonner`.
4. **No routing needed**: The app is a single page at `/`. No additional routes will be created.
5. **localStorage key**: We will use the key `demo-todo-tasks` to avoid collisions.
6. **Task ordering**: "New tasks appear at the top" means prepend to the array. No drag-and-drop reordering is in scope.
7. **Filter state**: Filter selection (All/Active/Completed) does not need to persist across page refresh -- it resets to "All".
8. **Reduced motion**: We will wrap all CSS transitions and animations in a `prefers-reduced-motion` media query, disabling them when the user prefers reduced motion.

## Architecture Decisions

1. **Single client component page**: The main page at `src/app/page.tsx` will be a server component that renders a `<TodoApp />` client component. All interactivity lives in client components.
2. **Custom hook `useLocalStorage`**: A reusable hook in `src/hooks/use-local-storage.ts` that syncs React state with localStorage. This is the shared data layer all feature components depend on.
3. **Task type**: A TypeScript interface `Task` with `id: string`, `text: string`, `completed: boolean`, `createdAt: number` defined in `src/types/todo.ts`.
4. **Component decomposition**:
   - `TodoApp` -- top-level client component, owns state via `useLocalStorage`
   - `AddTaskForm` -- input + button for adding tasks
   - `TaskList` -- renders filtered list of tasks or empty state
   - `TaskItem` -- single task row: checkbox, text, delete button
   - `TaskFilters` -- All/Active/Completed filter buttons + Clear completed
   - `TaskCount` -- displays "X tasks remaining"
5. **Theme tokens**: The primary color `#024860` is defined in `src/app/globals.css` as CSS custom properties and mapped to Tailwind theme tokens. Components reference `bg-primary`, `text-primary`, `text-primary-foreground`, etc.
6. **shadcn/ui components used**: Button, Input, Card, Checkbox, Sonner (toast).
7. **Testing strategy**: Vitest + React Testing Library for unit tests on the hook and components. Playwright for e2e tests covering all acceptance criteria and responsive screenshot tests at 8 widths.

## Tickets

### DEMO-TODO-1: Project scaffolding and configuration

**Goal**: Initialize the Next.js 15 project with TypeScript strict mode, Tailwind CSS v4, shadcn/ui, Vitest, Playwright, and theme tokens. After this ticket, `pnpm dev`, `pnpm lint`, `pnpm test`, and `pnpm build` all work.

**Files to create/modify**:
- `package.json` (created by `create-next-app` or manually)
- `tsconfig.json`
- `next.config.ts`
- `src/app/layout.tsx`
- `src/app/page.tsx` (placeholder)
- `src/app/globals.css` (theme tokens with `#024860`)
- `tailwind.config.ts` (if needed for v4)
- `components.json` (shadcn config)
- `vitest.config.ts`
- `vitest.setup.ts`
- `playwright.config.ts`
- `src/components/ui/button.tsx` (shadcn)
- `src/components/ui/input.tsx` (shadcn)
- `src/components/ui/card.tsx` (shadcn)
- `src/components/ui/checkbox.tsx` (shadcn)
- `src/components/ui/sonner.tsx` (shadcn toast)
- `pnpm-lock.yaml`
- `.gitignore` (update for Next.js artifacts)

**Acceptance criteria**:
- [ ] `pnpm install` completes without errors on Node.js 22
- [ ] `pnpm dev` starts the dev server and loads a page at localhost
- [ ] `pnpm build` completes successfully
- [ ] `pnpm lint` passes
- [ ] `pnpm test` runs Vitest (can be zero tests, must not error)
- [ ] TypeScript strict mode is enabled in `tsconfig.json`
- [ ] The primary color `#024860` is defined as CSS custom properties in `globals.css`
- [ ] shadcn/ui components (Button, Input, Card, Checkbox, Sonner) are installed in `src/components/ui/`
- [ ] Playwright config exists and targets Chromium
- [ ] The layout includes the Sonner `<Toaster />` component

**Dependencies**: None

**Size**: M

---

### DEMO-TODO-2: Task data model and useLocalStorage hook

**Goal**: Create the `Task` TypeScript type and a `useLocalStorage` custom hook that persists state to localStorage with proper SSR handling. Include unit tests.

**Files to create/modify**:
- `src/types/todo.ts`
- `src/hooks/use-local-storage.ts`
- `tests/unit/use-local-storage.test.ts`

**Acceptance criteria**:
- [ ] `Task` type is exported with fields: `id` (string), `text` (string), `completed` (boolean), `createdAt` (number)
- [ ] `useLocalStorage<T>(key, initialValue)` hook reads from and writes to localStorage
- [ ] Hook handles SSR gracefully (no `window is not defined` errors)
- [ ] Hook handles corrupted/invalid JSON in localStorage without crashing
- [ ] Unit tests verify: initial value when localStorage is empty, persistence after setState, recovery from bad data
- [ ] `pnpm test` passes with all new tests green

**Dependencies**: DEMO-TODO-1

**Size**: S

---

### DEMO-TODO-3: TodoApp shell, AddTaskForm, and TaskCount components

**Goal**: Build the main `TodoApp` client component with the `AddTaskForm` for adding tasks and the `TaskCount` display. Tasks are stored via the `useLocalStorage` hook. Toast notifications appear on empty input. New tasks prepend to the list.

**Files to create/modify**:
- `src/components/todo-app.tsx`
- `src/components/add-task-form.tsx`
- `src/components/task-count.tsx`
- `src/app/page.tsx` (update to render `<TodoApp />`)
- `tests/unit/add-task-form.test.ts`
- `tests/unit/task-count.test.ts`

**Acceptance criteria**:
- [ ] An input field and "Add" button are rendered on the page
- [ ] Typing text and clicking "Add" creates a new task (prepended to the list)
- [ ] Pressing Enter in the input also adds the task
- [ ] Submitting an empty input shows a toast error ("Task cannot be empty")
- [ ] The input is cleared after a successful add
- [ ] "X tasks remaining" text displays the correct count of incomplete tasks
- [ ] The count updates when tasks are added
- [ ] Unit tests cover: add via button click, add via Enter, empty input validation, count display
- [ ] `pnpm lint` and `pnpm test` pass

**Dependencies**: DEMO-TODO-2

**Size**: M

---

### DEMO-TODO-4: TaskList and TaskItem components (display, complete, delete)

**Goal**: Build the `TaskList` and `TaskItem` components. Display all tasks with checkbox, text, and delete button. Support toggling completion (strikethrough + muted style) and deleting tasks (with toast confirmation). Show empty state when no tasks exist.

**Files to create/modify**:
- `src/components/task-list.tsx`
- `src/components/task-item.tsx`
- `src/components/todo-app.tsx` (integrate TaskList)
- `tests/unit/task-item.test.ts`
- `tests/unit/task-list.test.ts`

**Acceptance criteria**:
- [ ] Each task renders a checkbox, task text, and a delete button (trash icon from lucide-react)
- [ ] Clicking the checkbox toggles the task between done and not done
- [ ] Completed tasks show strikethrough text and muted color (using theme tokens)
- [ ] Clicking delete removes the task from the list
- [ ] A toast ("Task deleted") appears after deleting a task
- [ ] When there are no tasks, an empty state message is shown ("No tasks yet. Add one above!")
- [ ] The task count in `TaskCount` updates correctly after completing or deleting tasks
- [ ] Unit tests cover: toggle completion, delete task, empty state display
- [ ] `pnpm lint` and `pnpm test` pass

**Dependencies**: DEMO-TODO-3

**Size**: M

---

### DEMO-TODO-5: TaskFilters component (All, Active, Completed)

**Goal**: Build the `TaskFilters` component with three filter buttons (All, Active, Completed) that control which tasks are visible. Default filter is "All".

**Files to create/modify**:
- `src/components/task-filters.tsx`
- `src/components/todo-app.tsx` (integrate filter state and pass filtered tasks to TaskList)
- `tests/unit/task-filters.test.ts`

**Acceptance criteria**:
- [ ] Three filter buttons are rendered: All, Active, Completed
- [ ] "All" is the default active filter
- [ ] Clicking "Active" shows only incomplete tasks
- [ ] Clicking "Completed" shows only completed tasks
- [ ] Clicking "All" shows all tasks
- [ ] The active filter button has a visually distinct style (using theme tokens)
- [ ] Empty state shows appropriately when a filter has no matching tasks
- [ ] Unit tests cover: filter switching, correct task visibility per filter
- [ ] `pnpm lint` and `pnpm test` pass

**Dependencies**: DEMO-TODO-4

**Size**: S

---

### DEMO-TODO-6: Clear Completed feature

**Goal**: Add a "Clear completed" button that removes all completed tasks at once, with a toast notification showing the count of cleared tasks. The button is only visible when at least one completed task exists.

**Files to create/modify**:
- `src/components/task-filters.tsx` (add Clear completed button, or create a new component)
- `src/components/todo-app.tsx` (wire up the clear handler)
- `tests/unit/clear-completed.test.ts`

**Acceptance criteria**:
- [ ] A "Clear completed" button is visible when there is at least one completed task
- [ ] The button is hidden when there are no completed tasks
- [ ] Clicking the button removes all completed tasks
- [ ] A toast appears saying "Cleared X tasks" (where X is the number removed)
- [ ] The task count and filter view update correctly after clearing
- [ ] Unit tests cover: button visibility, clearing tasks, toast message, count update
- [ ] `pnpm lint` and `pnpm test` pass

**Dependencies**: DEMO-TODO-5

**Size**: S

---

### DEMO-TODO-7: localStorage persistence and page refresh

**Goal**: Ensure tasks persist across page refresh. Verify that the full data lifecycle works: add tasks, refresh the page, and tasks reappear with their completion state intact.

**Files to create/modify**:
- `src/hooks/use-local-storage.ts` (verify/fix any hydration issues)
- `src/components/todo-app.tsx` (verify hydration safety)
- `tests/unit/persistence.test.ts`

**Acceptance criteria**:
- [ ] Tasks survive a full page refresh (data is read back from localStorage on mount)
- [ ] Completion state (checked/unchecked) is preserved across refresh
- [ ] Deleting a task and refreshing confirms the task is gone
- [ ] No React hydration mismatch warnings in the console
- [ ] Unit tests verify persistence round-trip (write to localStorage, remount component, verify data)
- [ ] `pnpm lint` and `pnpm test` pass

**Dependencies**: DEMO-TODO-4

**Size**: S

---

### DEMO-TODO-8: Playwright end-to-end tests and responsive screenshots

**Goal**: Write Playwright e2e tests that cover all acceptance criteria from the requirements. Include responsive screenshot tests at all 8 specified widths to verify no horizontal scrolling.

**Files to create/modify**:
- `tests/e2e/todo-app.spec.ts`
- `tests/e2e/responsive.spec.ts`
- `playwright.config.ts` (verify/update if needed)

**Acceptance criteria**:
- [ ] E2E test: add a task via button click and via Enter key
- [ ] E2E test: empty input shows toast error
- [ ] E2E test: complete a task (checkbox toggle, strikethrough appears)
- [ ] E2E test: delete a task (toast appears, task removed)
- [ ] E2E test: filter tasks (All, Active, Completed)
- [ ] E2E test: clear completed (button appears/disappears, toast with count)
- [ ] E2E test: task count updates correctly
- [ ] E2E test: tasks persist after page reload
- [ ] E2E test: empty state appears when no tasks exist
- [ ] E2E test: keyboard navigation (Tab through controls, Enter to add)
- [ ] Responsive test: screenshots at 360, 390, 414, 768, 1024, 1280, 1440, 1920px
- [ ] Responsive test: no horizontal scrollbar at any width (document.documentElement.scrollWidth <= viewport width)
- [ ] All tests pass with `pnpm exec playwright test`
- [ ] `pnpm build` still passes

**Dependencies**: DEMO-TODO-6, DEMO-TODO-7

**Size**: M

---

### DEMO-TODO-9: Accessibility audit and fixes

**Goal**: Run an automated accessibility audit (axe-core via Playwright) and fix any WCAG 2.2 AA violations. Verify focus rings, semantic HTML, keyboard navigation, contrast ratios, and `prefers-reduced-motion` support.

**Files to create/modify**:
- `tests/e2e/accessibility.spec.ts`
- `src/components/*.tsx` (fix any a11y issues found)
- `src/app/globals.css` (fix any contrast or motion issues)

**Acceptance criteria**:
- [ ] axe-core Playwright scan reports zero serious or critical violations
- [ ] All interactive elements have visible focus indicators (focus rings)
- [ ] Semantic HTML is used: headings, labels, buttons (not divs with click handlers)
- [ ] All form inputs have associated labels (visible or aria-label)
- [ ] Keyboard navigation works: Tab moves through all controls in logical order
- [ ] `prefers-reduced-motion: reduce` disables all CSS transitions and animations
- [ ] Color contrast meets WCAG AA ratio (4.5:1 for normal text, 3:1 for large text)
- [ ] The delete button has an accessible name (aria-label="Delete task")
- [ ] `pnpm exec playwright test tests/e2e/accessibility.spec.ts` passes
- [ ] `pnpm lint` and `pnpm build` pass

**Dependencies**: DEMO-TODO-6, DEMO-TODO-7

**Size**: M

## Parallel Groups

### Group 1 (Sprint 1) -- Foundation
| Ticket | Title |
|--------|-------|
| DEMO-TODO-1 | Project scaffolding and configuration |

This must be completed first. Everything else depends on it.

### Group 2 (Sprint 2) -- Data layer
| Ticket | Title |
|--------|-------|
| DEMO-TODO-2 | Task data model and useLocalStorage hook |

This is a single ticket, but it unblocks all the UI work.

### Group 3 (Sprint 3) -- Core features
| Ticket | Title | Notes |
|--------|-------|-------|
| DEMO-TODO-3 | AddTaskForm and TaskCount | Builds the shell + add functionality |
| *(blocked)* | | DEMO-TODO-4, 5, 6 depend on DEMO-TODO-3 sequentially |

DEMO-TODO-3 must complete before 4, 5, and 6 because they all modify `todo-app.tsx`. After DEMO-TODO-3 is done, DEMO-TODO-4 can proceed. After DEMO-TODO-4 is done, DEMO-TODO-5 and DEMO-TODO-7 can run in parallel (they touch different files). After DEMO-TODO-5, DEMO-TODO-6 can proceed.

**Recommended build order within Group 3**:
1. DEMO-TODO-3
2. DEMO-TODO-4
3. DEMO-TODO-5 and DEMO-TODO-7 (parallel -- different files)
4. DEMO-TODO-6

### Group 4 (Sprint 4) -- Testing and polish
| Ticket | Title | Notes |
|--------|-------|-------|
| DEMO-TODO-8 | Playwright e2e and responsive tests | Can run in parallel with DEMO-TODO-9 |
| DEMO-TODO-9 | Accessibility audit and fixes | Can run in parallel with DEMO-TODO-8 |

These two tickets are independent of each other (different test files, different concerns) and can be built simultaneously once all features are complete.

### Sprint execution plan

| Sprint | Tickets (parallel) | Max parallel agents |
|--------|-------------------|-------------------|
| 1 | DEMO-TODO-1 | 1 |
| 2 | DEMO-TODO-2 | 1 |
| 3a | DEMO-TODO-3 | 1 |
| 3b | DEMO-TODO-4 | 1 |
| 3c | DEMO-TODO-5, DEMO-TODO-7 | 2 |
| 3d | DEMO-TODO-6 | 1 |
| 4 | DEMO-TODO-8, DEMO-TODO-9 | 2 |

**Note**: Sprints 1 and 2 are small and fast. The `/run-sprint` command picks up to 3 ready tickets at a time, so the practical grouping will be:
- Run 1: DEMO-TODO-1 (solo, foundation)
- Run 2: DEMO-TODO-2 (solo, data layer)
- Run 3: DEMO-TODO-3 (solo, shell + add form)
- Run 4: DEMO-TODO-4 (solo, display + complete + delete)
- Run 5: DEMO-TODO-5, DEMO-TODO-7 (parallel, filters + persistence)
- Run 6: DEMO-TODO-6 (solo, clear completed)
- Run 7: DEMO-TODO-8, DEMO-TODO-9 (parallel, e2e tests + a11y)

## Risks

1. **shadcn/ui + Tailwind v4 compatibility**: Tailwind CSS v4 is relatively new. Some shadcn/ui components may need adjustments for v4 syntax. Mitigation: the scaffolding ticket (DEMO-TODO-1) will verify all shadcn components install and render correctly before other work begins.

2. **Hydration mismatches with localStorage**: Reading from localStorage during SSR causes hydration errors. Mitigation: the `useLocalStorage` hook must defer reads to `useEffect` and use a loading/mounted state flag. This is covered in DEMO-TODO-2 and verified in DEMO-TODO-7.

3. **Sequential bottleneck in Group 3**: Most feature tickets touch `todo-app.tsx`, creating a chain of dependencies. Mitigation: we have minimized the overlap by keeping each ticket focused on specific components, but the shared state container means they cannot all be parallelized.

4. **Playwright in CI**: The CI workflow does not currently install Playwright browsers. The e2e ticket (DEMO-TODO-8) may need to update the CI workflow or provide instructions. Mitigation: document the setup clearly; e2e tests can be run locally and in a future CI update.

5. **axe-core false positives**: Automated accessibility scanning sometimes flags issues that are not real violations. Mitigation: the accessibility ticket should document any intentional exceptions.
