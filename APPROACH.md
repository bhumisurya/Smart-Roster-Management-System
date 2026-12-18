# Approach Note — Smart Roster Management System

## 1. Problem & Solution Overview
Managing monthly rosters for a 34-employee D2C operations team across 15 brands, 4 pods, and 4 processes (`CS`, `ACC`, `Retention`, `NDR`) is a constraint-satisfaction problem—not a simple calendar UI. This system models **brand operating calendars** independently from **employee schedules**, distinguishes **mandatory coverage** from **soft weekly-off preferences**, and provides **real-time conflict detection with ranked backup recommendations**.

## 2. Architecture & Key Decisions
- **Frontend-First Deterministic Engine**: Built with React, TypeScript, Vite, and Tailwind CSS, with `localStorage` persistence so the app deploys as a zero-config static site (Vercel/Netlify/Cloudflare Pages) while remaining responsive and testable.
- **Constraint Hierarchy**:
  - *Hard Constraints*: Approved leaves (`PLANNED_LEAVE`, `COMP_OFF`, `UNPLANNED_LEAVE`), brand/process operating rules (`365_DAYS`, `DAILY_NO_HOLIDAYS`, `NO_SUNDAYS_NO_HOLIDAYS`), and `minStaff` per process.
  - *Soft Constraints*: Employee `preferredWeeklyOff`. Mandatory coverage overrides preferred weekly offs and logs a `WARNING` (`PREFERENCE_OVERRIDDEN`).
- **Draft vs. Published Gate**: Rosters start in `DRAFT` and cannot be `PUBLISHED` while any `CRITICAL` coverage gap exists.
- **In-Place Change Handling**: Applying a leave or manual cell edit updates only the affected employee/date and re-runs `validateRoster`, preserving unaffected schedules.

## 3. 3–5 Minute Demo Video Walkthrough Script
1. **0:00–0:45 — Overview & Master Data**: Show KPI cards (34 employees, 15 brands, 4 pods) and the **Team, Brands & Rules** tab (80% single-resource vs. 20% multi-resource brands).
2. **0:45–1:45 — Roster Generation & 5 Views**: Switch between Company-wide, Pod-wise, Brand-wise (highlighting daily coverage status), Process-wise, and Employee-wise views.
3. **1:45–2:45 — Conflict Detection & Ranked Backups**: Open **Conflicts & Validation**, inspect a `CRITICAL` gap and a `WARNING` preference override, and click **Assign Backup** to resolve a gap in one click.
4. **2:45–3:45 — Post-Roster Change & Publish Gate**: Click **Apply Change** to simulate an unplanned leave, observe the immediate gap detection, resolve it, and click **Publish** + **Export CSV**.
