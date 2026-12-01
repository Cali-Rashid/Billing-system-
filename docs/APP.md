# University of Hargaisa — Student Billing System
- Version: v1.3 · Level: 1 Prototype · Updated: 2026-12-01
- File: index.html · Working style: Pair · Git: local Git

## Idea and users
A single-file Student Billing System where an Admin/Bursar creates and manages student fee bills, and a Student can sign in (via demo role switcher) to see which payments are **Done (Paid)** and which are **Pending Payment**.
- **Admin / Bursar**: Full access to create/edit bills, record payments, view all students, and inspect school-wide billing metrics.
- **Student**: Scoped view showing only their own bills, payment status (`Paid / Done` vs. `Pending Payment` / `Overdue`), and payment receipts.

## Main journey
1. Admin creates a fee bill for a student (status starts as `Pending Payment`).
2. Switching to the **Student** role shows the bill clearly marked `Pending Payment` in their portal.
3. Payment is recorded (Admin records payment or Student submits demo payment), creating a `Payment` record and updating the bill status to `Paid / Done`.
4. Both the Student view (`Done`) and Dashboard KPI cards/charts update immediately.

## Screens and routes
| Screen | Hash route | Roles |
| ------ | ---------- | ----- |
| Dashboard | `#/dashboard` | Admin, Student (scoped) |
| Bills | `#/bills` | Admin, Student (own bills) |
| Bill Detail & Receipt | `#/bills/:id` | Admin, Student (own bills) |
| Students | `#/students` | Admin |
| Settings | `#/settings` | Admin, Student |
| Self-Tests | `#/__tests` | Admin, Student |

## Data model
| Entity | Fields (type) | Notes |
| ------ | ------------- | ----- |
| `Student` | `id` (uuid), `studentCode` (string), `name` (string), `email` (string), `program` (string), `createdAt` (ISO UTC), `updatedAt` (ISO UTC) | Demo student switcher selects active student when in Student role |
| `Bill` | `id` (uuid), `billNumber` (string), `studentId` (uuid), `title` (string), `category` (enum: Tuition/Lab/Library/Housing/Other), `amountCents` (int), `dueDate` (ISO date), `status` (enum: pending/paid/overdue), `createdAt` (ISO UTC), `updatedAt` (ISO UTC) | Money stored as integer cents |
| `Payment` | `id` (uuid), `billId` (uuid), `studentId` (uuid), `amountCents` (int), `method` (enum: Card/BankTransfer/Cash/Portal), `reference` (string), `paidAt` (ISO UTC), `createdAt` (ISO UTC) | Linked 1:1 to paid bills in V1 |

## Key figures
| Figure | Formula | Period |
| ------ | ------- | ------ |
| Total Billed | `sum(bill.amountCents)` | All / Selected period |
| Total Collected (Done) | `sum(bill.amountCents where status === 'paid')` | All / Selected period |
| Pending Payment | `sum(bill.amountCents where status === 'pending' or 'overdue')` | Current |
| Overdue Amount | `sum(bill.amountCents where status === 'overdue')` | Current |
| Collection Rate | `round((Total Collected / Total Billed) * 100)`% | Current |

## Features
| ID | Feature | Status | Version |
| -- | ------- | ------ | ------- |
| F1 | App shell, white background, dark blue accents & dark cyan highlights, light/dark toggle | Done | v1.0 |
| F2 | Role switcher (`Admin` / `Student` selector) with `can()` permission checks | Done | v1.0 |
| F3 | Seed data (multiple students, months, Paid/Pending/Overdue) + Reset demo data | Done | v1.0 |
| F4 | Dashboard with 5 KPI cards & 2 inline SVG charts (monthly trend + status breakdown) | Done | v1.0 |
| F5 | Bills list with search, status filter (`All`/`Pending`/`Paid`/`Overdue`), and sort | Done | v1.0 |
| F6 | Create / Edit Bill form with `SCHEMAS` field validation | Done | v1.0 |
| F7 | Record Payment flow updating bill from `Pending Payment` to `Done (Paid)` | Done | v1.0 |
| F8 | Bill detail page with clear `Done` / `Pending Payment` status & receipt summary | Done | v1.0 |
| F9 | Students directory (Admin) + bill count/balance per student | Done | v1.0 |
| F10 | Built-in self-tests (`#/__tests`) for `SCHEMAS` & `SERVICE` | Done | v1.0 |
| F11 | Printable receipt / PDF print styles | Done | v1.2 |
| F12 | CSV export of bills & payments | Done | v1.2 |
| F13 | Partial / installment payments | Backlog | — |
| F14 | Bulk fee assignment by program/class | Backlog | — |
| F15 | Payment approval queue (Student submits reference → Admin verifies) | Backlog | — |
| F16 | Command palette (`Ctrl+K` / `⌘K`) & keyboard shortcuts | Backlog | — |

## Decisions
| Date | Decision | Reason |
| ---- | -------- | ------ |
| 2026-11-29 | Level 1 Prototype in single `index.html` using `localStorage` | Matches playbook defaults for fast initial build |
| 2026-11-29 | Theme: White background, Dark Blue primary/accents, Dark Cyan for highlighted text | User color preference in discovery |
| 2026-11-29 | Demo roles: Admin/Bursar + Student | Lets user test creating bills and viewing Done vs. Pending as a student |

## Versions
| Version | Date | Changes |
| ------- | ---- | ------- |
| v1.3 | 2026-12-01 | Embedded uploaded logo image (`WhatsApp Image 2026-11-29 at 9.09.22 AM.jpeg`) in sidebar brand, favicon, and print receipt header |
| v1.2 | 2026-11-30 | F11 Print receipt styles + Print Receipt button on paid bills; F12 CSV export of all visible bills & payments |
| v1.1 | 2026-11-29 | Renamed institution to University of Hargaisa and updated seeded students (Ali Rashid, Guuleed Maxamuud, Fahad Ali, Maxamed Mowleed, Khalid Sulub) |
| v1.0 | 2026-11-29 | Initial brief and Version 1 scope |

## Feedback and open questions
- Confirm white background + dark blue primary + dark cyan highlighted text matches your vision (Gate 1).
