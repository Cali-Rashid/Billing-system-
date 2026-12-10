# University of Hargaisa — Student Billing System

A React, JavaScript, and Tailwind CSS web application for managing student tuition and fee billing, installment payments, Bursar payment approvals, and printable receipts.

## Stack
- React 19
- Vite 6
- Tailwind CSS v4

## Development
```bash
npm install
npm run dev
```

### Scripts
- `npm run dev` — Start local development server
- `npm run build` — Build production assets into `dist/`
- `npm run preview` — Preview production build locally
- `npm test` — Run unit tests (`src/shared/run-tests.mjs`)

## Features
- **Bursar / Admin Portal:** Dashboard KPIs and charts, create/edit/delete bills, bulk fee assignment by program, installment payment recording, student payment verification queue, student directory, and CSV export.
- **Student Portal:** Scoped view of student bills and balances, payment reference submission, payment history, and printable official receipts.
- **Quick Search (`Ctrl+K` / `⌘K`):** Jump directly to bills, students, pages, and actions.
