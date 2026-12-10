# University of Hargaisa — Student Billing System (`UOH Billing`)

A React, JavaScript, and Tailwind CSS web application for managing student fee bills, installment payments, Bursar payment approvals, and official printable receipts.

## Tech Stack
- **Frontend:** React 19 + Vite 6 + Tailwind CSS v4
- **Architecture:** Modular pages (`src/pages/`), reusable UI components (`src/components/`), and pure schema/business/storage modules (`src/shared/`)

## Getting Started
```bash
npm install
npm run dev
```
Then open the local Vite URL shown in your terminal.

### Useful Scripts
- `npm run dev` — Start development server
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview production build locally
- `npm test` — Run unit self-tests (`src/shared/run-tests.mjs`)

## Demo Roles
Use the **Demo Role Switcher** in the bottom-left sidebar:
- **Admin / Bursar (Demo):** Create/edit/delete bills, bulk-assign fees by program, record full or partial payments, approve/reject student payment submissions, manage students, and view school-wide KPIs.
- **Student (Demo):** Pick any student to view only their bills (`Done · Paid`, `Partial Paid`, `Pending Payment`, `Overdue`), submit payment references for approval, and print receipts.

## Shortcuts & Data
- Press **`Ctrl+K`** (or **`⌘K`**) to open the Quick Command Palette and jump to any bill, student, or action.
- Currently at **Level 1 (Prototype)**: uses sample seed data stored in browser `localStorage` (`edubill:db`, `schemaVersion: 3`).
- Click **Settings → Reset Demo Data** (as Admin) anytime to restore the original sample records.
- Open `#/__tests` inside the app (or run `npm test`) to execute all built-in self-tests.
