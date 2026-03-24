# Velozity Tracker

A Multi-View Project Tracker UI built for the **Velozity Global Solutions Technical Hiring Assessment**.

**Live Demo:** _[Add Vercel/Netlify URL after deployment]_  
**Repo:** _[Add GitHub/GitLab URL]_

---

## Setup Instructions

### Prerequisites
- Node.js 18 or higher
- npm 9 or higher

### Install & Run

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd velozity-tracker

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev
# → Opens at http://localhost:5173
```

### Production Build

```bash
npm run build   # Compiles TypeScript + bundles via Vite
npm run preview # Serves the /dist folder locally
```

---

## State Management Decision — React Context + useReducer

I chose **React Context + useReducer** over Zustand for three reasons:

1. **Zero external dependencies.** No third-party state library means a smaller bundle, which directly contributes to the Lighthouse performance score requirement.

2. **Transparent, auditable mutations.** All state changes flow through a single `taskReducer` function. Every action (`MOVE_TASK`, `SET_FILTERS`, `SET_SORT`, etc.) is explicitly typed and traceable, making the drag-and-drop status mutations and filter state easy to reason about and debug.

3. **Right-sized for this domain.** The app has one primary entity (tasks), one active view, one filter object, and one sort state. A dedicated store library would add abstraction without adding value at this scale.

Derived state (`filteredTasks`, `hasActiveFilters`) is computed inside the provider using `useMemo`, so every consumer receives pre-filtered, pre-sorted data without redundant work.

---

## Virtual Scrolling Implementation

The List View renders **500+ rows without any virtual scrolling library**. The approach relies on a fixed, known row height:

```
ROW_HEIGHT  = 52px   (constant — every row is exactly this tall)
BUFFER_ROWS = 5      (rows rendered above and below the visible area)

visibleStart = max(0, floor(scrollTop / ROW_HEIGHT) - BUFFER_ROWS)
visibleEnd   = min(totalRows, ceil((scrollTop + containerHeight) / ROW_HEIGHT) + BUFFER_ROWS)
```

Only rows `[visibleStart, visibleEnd]` are mounted in the DOM at any time (~20–30 nodes regardless of dataset size).

**Layout preservation** uses two spacer `<div>` elements:
- **Top spacer** height = `visibleStart × ROW_HEIGHT` — pushes rendered rows to the correct scroll position.
- **Bottom spacer** height = `(totalRows - visibleEnd) × ROW_HEIGHT` — keeps the scrollbar thumb sized correctly.

The result: smooth scrolling with no blank gaps, no flickering, and correct total row count at any scroll speed.

---

## Drag-and-Drop Implementation

Custom drag-and-drop built entirely with the **Pointer Events API** — no react-beautiful-dnd, no dnd-kit, no SortableJS.

**How it works:**

1. **`onPointerDown`** — Calls `setPointerCapture` on the card element so pointer events continue even if the cursor leaves the element. Clones the card as a `position: fixed` ghost element (opacity 0.78, slight rotation and scale), and inserts a same-height placeholder `<div>` at the original position *before* hiding the source card.

2. **`onPointerMove`** — Translates the ghost with the cursor by accumulating deltas. Temporarily sets `pointer-events: none` on the ghost and calls `document.elementFromPoint()` to find the column underneath, then applies a highlight class to that column.

3. **`onPointerUp`** — Removes the ghost and placeholder, restores the source card, cleans up highlight classes. If a valid column was targeted, dispatches `MOVE_TASK`. If dropped outside any column, the source card is simply restored — no snap-back animation needed because the original element was never moved.

**Touch support** is automatic because pointer events abstract over both mouse and touch input natively.

---

## Placeholder Without Layout Shift

The placeholder is inserted into the DOM *before* `sourceEl.style.display = 'none'` is called. This ensures the column height never collapses mid-drag. The placeholder matches the exact pixel height of the source card, so no element in the column shifts position during the drag.

---

## Explanation (150–250 words)

The hardest UI problem was preventing layout shift during Kanban drag. Naive implementations hide the card first — the column immediately collapses and every card below jumps upward, which also breaks the drop-zone detection logic since element positions have changed. The fix is to insert the placeholder before hiding the source, keeping the column height constant for the entire drag lifecycle.

For the ghost card, the key challenge was position tracking. Rather than using a transform offset from the drag start point, I track running deltas — adding `(currentX - prevX)` to the ghost's `left` each frame. This avoids accumulated floating-point drift over long drags and keeps the ghost locked under the cursor precisely.

One thing I would refactor with more time: the `useDragAndDrop` hook currently manages drag state in a `useRef` and directly manipulates the DOM for the ghost and column highlights. While this is intentionally imperative for performance (avoiding React re-renders during every `pointermove` event), it creates a tight coupling between the hook and DOM structure. A cleaner architecture would lift `draggingTaskId` and `hoveredColumn` into the Context reducer as `DRAG_START` / `DRAG_END` actions, making the Kanban column highlight declarative and independently testable. The ghost would remain a portal for performance reasons, but its state would be React-controlled.

---

## Lighthouse Score

> Run `npm run build && npm run preview`, open Chrome DevTools → Lighthouse → Desktop mode, generate report, and paste screenshot here.

**Target: 85+ on Desktop**

Optimisations applied:
- Views lazy-loaded with `React.lazy` + `Suspense`
- `TaskCard` wrapped in `React.memo`
- `filteredTasks` and `presenceMap` computed with `useMemo`
- No unused imports (`tsc --noUnusedLocals` enforced)
- No heavy third-party libraries in production bundle

---

## File Structure

```
velozity-tracker/
├── src/
│   ├── types/index.ts          ← All TypeScript interfaces and constants
│   ├── data/seed.ts            ← 500+ task generator with edge cases
│   ├── store/TaskContext.tsx   ← Context + useReducer (single source of truth)
│   ├── utils/dateUtils.ts      ← Due date formatting logic
│   ├── hooks/
│   │   ├── useFilterSync.ts    ← Bidirectional URL ↔ filter sync
│   │   ├── usePresence.ts      ← Live collaboration simulation
│   │   └── useDragAndDrop.ts   ← Custom DnD via Pointer Events API
│   ├── components/
│   │   ├── TaskCard.tsx        ← Kanban card (React.memo)
│   │   ├── FilterBar.tsx       ← Custom multi-select dropdowns
│   │   └── PresenceBar.tsx     ← "N people viewing" top bar
│   ├── views/
│   │   ├── KanbanView.tsx      ← 4-column board
│   │   ├── ListView.tsx        ← Virtual scroll table
│   │   └── TimelineView.tsx    ← Gantt chart
│   ├── App.tsx                 ← Shell: header + view switcher + layout
│   └── main.tsx                ← Entry point wraps app in TaskProvider
├── index.html
├── vite.config.ts
├── tsconfig.json
└── package.json
```