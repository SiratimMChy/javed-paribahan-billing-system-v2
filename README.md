# Javed Paribahan — Bill Payment Statement Manager (v2)

A practical freight billing and statement management web app built with React, Vite, and Tailwind CSS—designed around how a transport office actually works day to day.

## The Story Behind This Project

When I worked with **Javed Paribahan — Transport Services** on a project-based Web Developer engagement, tracking daily freight trips and preparing monthly client bills was still largely manual. Operations staff had to organize challan numbers, driver and truck records, tonnage, and payouts across multiple client companies—each with slightly different billing columns—where a single missed entry or duplicate challan could delay payments.

To solve that, I designed, developed, and deployed the first version (**v1**) of this browser-based Bill Payment Statement Manager. It gave the team a structured, reliable way to record trips, calculate totals automatically, and generate clean bills. After the project wrapped up and was signed off with a formal letter of recommendation from company leadership, I decided to revisit the project on my own time and build **v2**—refactoring the single-page codebase into clean modules, strengthening validation and duplicate checks, adding search and company filtering, and redesigning the ledger and print views.

> *Note: While v1 was built during my completed project engagement with Javed Paribahan, this v2 repository is an independent post-engagement iteration created for portfolio showcase and continued refinement—not an active official production release for the company.*

## Why Browser `localStorage` Instead of a Separate Database?

While a dedicated backend and database could easily have been implemented if required, client projects are engineered around actual business requirements rather than unnecessary complexity. Storing working statements in browser `localStorage` was a deliberate architectural choice shaped directly by the workflow the company requested:

1. **Zero-setup browser workspace**: Staff can open the application immediately on office machines without configuring or administering a separate database server (`localStorage` holds active statements under `billStatements` and temporary drafts under `billStatementDraft`).
2. **Excel-first reporting**: Rather than maintaining records in a separate database, the team's established accounting and archiving workflow centers on **Excel spreadsheets**—making clean `.xlsx` export a primary requirement.
3. **On-demand Google Sheets sync**: Whenever records need centralized sharing or cloud storage, bulk statement data syncs directly to **Google Sheets** via a lightweight Apps Script endpoint.
4. **Instant print-ready statements**: Billing clerks can print or save client-ready PDF statements directly from the browser immediately after entering trips.

Rather than introducing a separate database server that the workflow did not call for, building around `localStorage` alongside direct Excel export, Google Sheets sync, and print-ready PDFs delivered the exact solution the company asked for.

## How It Works in Practice

- **Tailored per Client Company**: Selecting **City Edible Oil Ltd.**, **Rupshi Feed Mills Ltd** (which adds a `Floating` column), or **Rupshi Foods Limited** (which adds a `Solo / Group` column) adapts the entry form and statement table automatically—even preserving typed trip details if you switch companies mid-entry.
- **Validation & Duplicate Prevention**: Every statement checks for required header fields (`Bill Number`, `Company Name`), valid dates, positive tonnage and payment amounts, and at least one challan per trip. It also guards against duplicate bill numbers, duplicate `Customer + Date` entries in the same statement, and duplicate challans within a trip, across trips, or across saved statements—highlighting errors inline and scrolling straight to the first issue.
- **Auto-Save Drafts & Live Totals**: Unsaved new statement drafts auto-save every 30 seconds (and when closing the modal with `×`), offering one-click recovery for up to an hour. Total tonnage and payable amounts update live as entries change.
- **Search, Filtering & Summary Strip**: At a glance, the top summary strip tracks total statements, truck trips, tonnage, and freight bill amounts. You can search across bill numbers, customers, challans, drivers, or trucks, or filter by company without affecting full exports.
- **Export & Print Workflows**:
  - **Excel Export**: Packages all statements into a 13-column `Bill_Statements_YYYY-MM-DD.xlsx` workbook using SheetJS.
  - **Save as PDF / Print**: Targets only the chosen statement card, hides on-screen controls and action columns, and renders the official `Javed Paribahan` A4 receipt pad layout (letterhead, subtle `JP` watermark, total & English amount-in-words footer, authorized signature, and address bar).
  - **Google Sheets Sync**: Posts serialized statement batches (`action=bulk`) to a configured Google Apps Script web app endpoint.

## How the Code Is Organized

```text
.
├── index.html                  # Vite HTML entry point with JP favicon
├── package.json                # React, Vite, Tailwind CSS, and SheetJS dependencies
├── vite.config.js              # Vite + React + Tailwind CSS plugin configuration
└── src/
    ├── main.jsx                # React root mount
    ├── index.css               # Tailwind CSS entry, custom scrollbars, animations & A4 print CSS
    ├── App.jsx                 # Application state, filtering, drafts, and CRUD orchestration
    ├── constants/
    │   └── companies.js        # Google Apps Script endpoint and client company map
    ├── utils/
    │   ├── formatters.js       # Date, currency, numeric, and English amount-in-words helpers
    │   ├── storage.js          # localStorage statements & 1-hour draft persistence
    │   ├── validation.js       # Header, entry, and duplicate challan validation
    │   └── export.js           # Targeted PDF print, SheetJS Excel export, and Google Sheets sync
    └── components/
        ├── Header.jsx          # Hero gradient header with JP emblem and action buttons
        ├── SummaryStrip.jsx    # 4-card KPI billing summary strip
        ├── FilterBar.jsx       # Search and company filter toolbar
        ├── StatementCard.jsx   # Responsive ledger card + official A4 receipt pad print view
        ├── StatementModal.jsx  # Create/edit statement modal with live totals
        ├── EntryCard.jsx       # Dynamic delivery entry & multi-challan editor
        ├── JpLogo.jsx          # Shared Javed Paribahan JP SVG emblem & watermark
        └── Toast.jsx           # Toast notification banner
```

## Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/SiratimMChy/javed-paribahan-billing-system-v2.git
   cd javed-paribahan-billing-system-v2
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Build for production or preview the production bundle:
   ```bash
   npm run build
   npm run preview
   ```

> **Offline vs. Online Behavior:** Entering statements, validation, auto-save drafts, filtering, Excel export (`xlsx`), and printing/saving PDFs all work completely offline once running/built. Syncing to Google Sheets requires an internet connection.

## Configuration & Stack

- **Endpoints & Companies**: `WEB_APP_URL` and `COMPANY_SHEET_MAP` live in `src/constants/companies.js` if you want to point Google Sheets sync to your own Apps Script deployment or add new client companies.
- **Stack**: React 19, Vite 6, Tailwind CSS v4, [SheetJS (`xlsx` v0.18.5)](https://sheetjs.com/), Browser `localStorage`, and Google Apps Script.
