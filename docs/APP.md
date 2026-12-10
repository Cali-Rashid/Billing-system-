# University of Hargaisa — Student Billing System
- Version: v2.0 · Level: 1 Prototype · Updated: 2026-12-10
- Stack: React 19, Vite 6, Tailwind CSS v4 · Working style: Pair · Git: Git + GitHub (`origin/master`)

## Idea and users
A React + Tailwind CSS Student Billing System where an Admin/Bursar creates and manages student fee bills, and a Student can sign in (via demo role switcher) to see which payments are **Done (Paid)**, **Partial Paid**, or **Pending Payment**, and submit payment references for Bursar verification.
- **Admin / Bursar**: Full access to create/edit/delete bills, bulk-assign fees by program, record full or installment payments, approve/reject student-submitted payment references, view all students, and inspect school-wide billing metrics.
- **Student**: Scoped view showing only their own bills, installment progress, payment status (`Done · Paid`, `Partial Paid`, `Pending Payment`, `Overdue`), payment receipts, and demo payment submission.

## Main journey
1. Admin creates an individual fee bill or bulk-assigns a fee by program (status starts as `Pending Payment`).
2. Switching to the **Student** role shows the bill clearly marked `Pending Payment` in their portal.
3. Student submits a payment reference (full or partial installment), entering the Bursar approval queue (`pending_verification`); or Admin records a payment directly.
4. Once approved/recorded, the `Payment` record updates the bill (`Partial Paid` or `Done · Paid`), and Dashboard KPI cards, charts, and printable receipts update immediately.

## Screens and routes
| Screen | Hash route | Roles |
| ------ | ---------- | ----- |
| Dashboard | `#/dashboard` | Admin, Student (scoped) |
| Bills & Payments | `#/bills` | Admin, Student (own bills) |
| Bill Detail & Receipt | `#/bills/:id` | Admin, Student (own bills) |
| Students | `#/students` | Admin |
| Settings | `#/settings` | Admin, Student |
| Self-Tests | `#/__tests` | Admin, Student |

## Data model
| Entity | Fields (type) | Notes |
| ------ | ------------- | ----- |
| `Student` | `id` (uuid), `studentCode` (string), `name` (string), `email` (string), `program` (string), `createdAt` (ISO UTC), `updatedAt` (ISO UTC) | Demo student switcher selects active student when in Student role |
| `Bill` | `id` (uuid), `billNumber` (string), `studentId` (uuid), `title` (string), `category` (enum: Tuition/Lab Fee/Library/Housing/Exam Fee/Other), `amountCents` (int), `paidCents` (int), `dueDate` (ISO date), `status` (enum: pending/partial/paid/overdue), `notes` (string), `createdAt` (ISO UTC), `updatedAt` (ISO UTC) | Money stored as integer cents |
| `Payment` | `id` (uuid), `billId` (uuid), `studentId` (uuid), `amountCents` (int), `method` (enum: Card/Bank Transfer/Cash/Student Portal), `reference` (string), `status` (enum: approved/pending_verification/rejected), `reviewNote` (string), `paidAt` (ISO UTC), `createdAt` (ISO UTC) | Supports multiple installments & verification workflow |

## Key figures
| Figure | Formula | Period |
| ------ | ------- | ------ |
| Total Billed | `sum(bill.amountCents)` | All / Selected period |
| Total Paid (Done) | `sum(bill.paidCents)` | All / Selected period |
| Pending Payment | `sum(bill.amountCents - bill.paidCents where status !== 'paid')` | Current |
| Overdue Balance | `sum(bill.amountCents - bill.paidCents where effectiveStatus === 'overdue')` | Current |
| Collection Rate | `round((Total Paid / Total Billed) * 100)`% | Current |

## Features
| ID | Feature | Status | Version |
| -- | ------- | ------ | ------- |
| F1 | App shell, white background, dark blue accents & dark cyan highlights, light/dark toggle | Done | v1.0 / v2.0 |
| F2 | Role switcher (`Admin` / `Student` selector) with `can()` permission checks | Done | v1.0 / v2.0 |
| F3 | Seed data (multiple students, months, Paid/Partial/Pending/Overdue) + Reset demo data | Done | v1.0 / v2.0 |
| F4 | Dashboard with 4 KPI cards & 2 inline SVG charts (monthly trend + status breakdown) | Done | v1.0 / v2.0 |
| F5 | Bills list with search, status tabs (`All`/`Paid`/`Partial`/`Pending`/`Overdue`), category filter, sort, pagination | Done | v1.0 / v2.0 |
| F6 | Create / Edit Bill form with `SCHEMAS` field validation | Done | v1.0 / v2.0 |
| F7 | Record Payment flow updating bill from `Pending Payment` to `Partial Paid` / `Done (Paid)` | Done | v1.0 / v2.0 |
| F8 | Bill detail page with payment progress bar, payment history & printable receipt | Done | v1.0 / v2.0 |
| F9 | Students directory (Admin) with search, program filter, balances, and student preview | Done | v1.0 / v2.0 |
| F10 | Built-in self-tests (`#/__tests` and `npm test`) for `SCHEMAS`, `SERVICE`, `session`, & `CSV` | Done | v1.0 / v2.0 |
| F11 | Printable receipt / PDF print styles with embedded institution logo | Done | v1.2 / v2.0 |
| F12 | CSV export of visible bills & payment totals | Done | v1.2 / v2.0 |
| F13 | Partial / installment payments with remaining balance tracking | Done | v2.0 |
| F14 | Bulk fee assignment by program or all students | Done | v2.0 |
| F15 | Payment approval queue (Student submits reference → Admin approves/rejects) | Done | v2.0 |
| F16 | Command palette (`Ctrl+K` / `⌘K`) & modal keyboard focus trapping | Done | v2.0 |

## Decisions
| Date | Decision | Reason |
| ---- | -------- | ------ |
| 2026-11-29 | Level 1 Prototype in single `index.html` using `localStorage` | Matches playbook defaults for fast initial build |
| 2026-11-29 | Theme: White background, Dark Blue primary/accents, Dark Cyan for highlighted text | User color preference in discovery |
| 2026-11-29 | Demo roles: Admin/Bursar + Student | Lets user test creating bills and viewing Done vs. Pending as a student |
| 2026-12-10 | Migrated from single-file HTML to React 19 + Vite 6 + Tailwind CSS v4 (`v2.0`) | Modular component architecture while keeping `shared/` pure business rules and `localStorage` Level 1 store |

## Versions
| Version | Date | Changes |
| ------- | ---- | ------- |
| v2.0 | 2026-12-10 | Migrated full frontend to React + Vite + Tailwind CSS v4; completed F13 (partial installments), F14 (bulk fee assignment), F15 (payment approval queue), F16 (`Ctrl+K` command palette), student directory filters, permission guards, and `schemaVersion: 3` migration |
| v1.3 | 2026-12-01 | Embedded uploaded logo image in sidebar brand, favicon, and print receipt header |
| v1.2 | 2026-11-30 | F11 Print receipt styles + Print Receipt button on paid bills; F12 CSV export of all visible bills & payments |
| v1.1 | 2026-11-29 | Renamed institution to University of Hargaisa and updated seeded students |
| v1.0 | 2026-11-29 | Initial brief and Version 1 scope |
