# Student Attendance Matrix

A Next.js (App Router) + Tailwind CSS dashboard and server-side proxy for the college attendance portal (`https://attendence-system-1910.vercel.app`), styled with a Minimalism & Swiss International grid aesthetic.

## Features

- **CORS-Free Server Proxy (`POST /api/attendance`):** Authenticates against the college portal server-side, extracts the session JWT from `Set-Cookie`, and aggregates subject totals and paginated IST-normalized attendance logs.
- **Subject Selection with Background Prefetch:** Immediately after login, opens a subject selector (with core & practical subjects pre-checked by default) while silently preloading attendance data in the background for instant dashboard transitions.
- **KPI Standing Overview:** Displays overall percentage ring (`GOOD` / `SAFE` / `LOW`), 75% compliance cushion/deficit, safe bunk / continuous attendance count, and Total / Present / Absent breakdowns.
- **Transposed Session Matrix:** Subjects as rows (sticky left column with wrapped names) and paginated dates/days as columns (`10` days per page), `Total Rate` column, `Daily Ratio` footer row, and hover/tap **Topic** popups on `P` / `A` badges.
- **What-If Simulator:** Real-time calculation for attending or bunking upcoming lectures against the 75% requirement.

## Tech Stack

- **Framework:** Next.js 15 (App Router, JSX)
- **UI:** React 19 + Tailwind CSS v4
- **Runtime:** Node.js `>=18.0.0` (zero extra backend dependencies)

## Project Structure

```text
src/
├── app/
│   ├── api/attendance/route.js   # Proxy API route (subjects & attendance logs)
│   ├── globals.css               # Tailwind CSS v4 base styles
│   ├── layout.jsx                # Root layout & metadata
│   └── page.jsx                  # Client state, localStorage persistence & background prefetch
├── components/
│   ├── Dashboard.jsx             # Top navbar & 4 KPI summary cards
│   ├── LoginScreen.jsx           # Student portal login form
│   ├── SessionMatrix.jsx         # Transposed matrix table & topic hover popup
│   ├── SubjectSelector.jsx       # Subject filter screen with default selection
│   └── WhatIfSimulator.jsx       # Attend/Bunk what-if calculator
└── lib/
    └── attendance.js             # Upstream login, hierarchy traversal, IST normalization & log pagination
```

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to Vercel

No environment variables are required.

### Option 1: Deploy via GitHub + Vercel Dashboard
1. Initialize Git (if not already a repo) and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Student Attendance Matrix"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. Open [Vercel](https://vercel.com/new), import your GitHub repository, keep the auto-detected **Next.js** preset, and click **Deploy**.

### Option 2: Deploy directly with Vercel CLI
```bash
npm i -g vercel
vercel --prod
```

