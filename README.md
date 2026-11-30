# University of Hargaisa — Student Billing System (`UOH Billing`)

A single-file web application (`index.html`) for managing student fee bills and tracking whether each payment is **Done (Paid)** or **Pending Payment**.

## How to open
- Double-click `index.html` to open it directly in Chrome, Edge, Firefox, or Safari — no server, `npm`, or build step required.

## Demo roles
Use the **Demo Role Switcher** in the bottom-left sidebar:
- **Admin / Bursar (Demo):** Create or edit bills, record payments, manage students, and view school-wide KPIs.
- **Student (Demo):** Pick any student to see only their bills, clearly showing `Done · Paid` vs. `Pending Payment` (plus demo `Pay Now`).

## Data & backup
- Currently at **Level 1 (Prototype)**: uses sample seed data stored in your browser's `localStorage`.
- Click **Settings → Reset Demo Data** anytime to restore the original sample records.
- Open `#/__tests` inside the app to run the built-in self-tests.
