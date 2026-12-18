# Smart Roster Management System

A constraint-based, browser-based roster management application built for multi-brand D2C operations teams. It plans, generates, validates, and manages monthly schedules across **34 employees**, **15 D2C brands**, **4 operational pods**, and multiple processes (`CS`, `ACC`, `Retention`, `NDR`).

## Features
- **Realistic Sample Dataset**: 34 employees across 4 pods (each with a Pod Lead), 15 brands (80% single-resource dedicated, 20% multi-resource with both distinct and overlapping process assignments), public holidays, and pre-seeded leaves/comp-offs.
- **Client-Specific Working Rules**: Configurable per-brand, per-process operating calendars (`365_DAYS`, `DAILY_NO_HOLIDAYS`, `NO_SUNDAYS_NO_HOLIDAYS`) and minimum staffing (`minStaff`) requirements.
- **Constraint-Based Roster Generation**: Separates **mandatory client coverage** from **employee weekly-off preferences**. When a conflict occurs, mandatory coverage takes priority and a `WARNING` is logged; when a leave creates an unresolvable gap, a `CRITICAL` conflict is flagged with **pod-level backup resource recommendations**.
- **5 Stakeholder Views**: Company-wide, Pod-wise, Brand-wise (with daily coverage status), Process-wise, and Employee-wise.
- **Live Manual Editing & Post-Roster Change Handling**: Click any cell to override a day's status or use **Apply Change** to simulate unplanned leave—the system re-validates in-place without rebuilding the entire roster.
- **CSV Export & Local Persistence**: Export any monthly roster to CSV; changes persist in `localStorage`.

## Setup Instructions
```bash
npm install
npm run dev
```
To build for production:
```bash
npm run build
```
No environment variables are required (the app runs client-side with `localStorage` persistence).

---

## Tell Us How You Think

1. **How did you model employees, brands, processes, pods, and their relationships?**
   - **Pods** group employees and brands under a `leadId` (Pod Lead).
   - **Employees** belong to a `podId`, have `skills[]`, and a `preferredWeeklyOff` (0–6).
   - **Brands** belong to a `podId` and contain an array of `BrandProcessRule`s (`process`, `operatingRule`, `minStaff`), decoupling a brand's operating calendar from individual employee schedules.
   - **Assignments** form a many-to-many join between `employeeId`, `brandId`, and `processes[]`, supporting single-resource brands, multi-resource brands, and cross-brand specialists.

2. **How does your system generate a roster and determine whether it satisfies the required constraints?**
   - `generateMonthlyRoster` iterates day-by-day: it applies approved leaves first (mandatory), checks whether any assigned brand-process operates on that date (handling public holidays), and evaluates whether granting an employee's `preferredWeeklyOff` would drop staffing below `minStaff`.
   - `validateRoster` then audits every operating brand-process on every day, flagging `CRITICAL` gaps (`COVERAGE_GAP`, `INSUFFICIENT_STAFF`, `NO_ASSIGNED_EMPLOYEE`) and `WARNING`s (`PREFERENCE_OVERRIDDEN`).

3. **How did you handle the difference between single-resource brands and brands with multiple employees?**
   - Single-resource brands have only 1 assigned employee, so any operating day where that employee is on leave immediately triggers a `COVERAGE_GAP` with pod backup recommendations.
   - Multi-resource brands evaluate `workingEmployees.length < minStaff` per process, allowing one employee to take a weekly off or leave as long as remaining peers satisfy `minStaff`.

4. **What happens when an employee manages all processes for a brand but is unavailable on a required working day?**
   - The system marks the employee as unavailable (e.g., `PLANNED_LEAVE` or `UNPLANNED_LEAVE`), flags a `CRITICAL` `COVERAGE_GAP` for each affected process on that date, and automatically scans the same Pod for available Float Specialists, Pod Leads, or skilled peers to suggest as backup candidates.

5. **How does your system handle conflicting requirements or insufficient staffing?**
   - It never silently generates an invalid roster. Mandatory coverage overrides soft preferences (`PREFERENCE_OVERRIDDEN` warning), while hard staffing shortfalls surface as `CRITICAL` conflicts in the **Conflicts & Validation** tab with actionable resolution hints.

6. **Which parts of the process did you automate, and which did you leave under human control? Why?**
   - **Automated**: Monthly schedule generation, holiday/operating-calendar filtering, preference-vs-coverage arbitration, conflict detection, and backup candidate discovery.
   - **Human Control**: Approving leaves, overriding individual cells, reassigning backups, and editing brand rules. Operational trade-offs (e.g., pulling a Pod Lead vs. hiring a float) require human judgment.

7. **If the company doubled its team and brand count, what would you change about your solution?**
   - Move state from `localStorage` to a relational backend (PostgreSQL + Prisma) with optimistic locking, add pagination/virtualization to the roster grid, and run roster generation in a background worker.

8. **If you had one additional week to work on this, what would you improve first?**
   - Add one-click "Auto-Assign Backup" from the conflict panel, fair weekly-off rotation tracking across months, and role-based approval workflows for Pod Leads.

## Project Links

- Live Application:https://smart-roster-management-systems.vercel.app
- GitHub Repository: https://github.com/bhumisurya/Smart-Roster-Management-System
- Demo Video: https://drive.google.com/file/d/1B3WRKdziHTtXMjs-toeRsY92jzmMCJa6/view?usp=sharing
- Project Audit Report: https://github.com/bhumisurya/Smart-Roster-Management-System/blob/main/PROJECT_AUDIT_REPORT.md

  ## Technology Stack

- Frontend: React 19, TypeScript
- Styling: Tailwind CSS
- Build Tool: Vite
- Icons: Lucide React
- Scheduling Engine: Deterministic constraint-based scheduling
- Data Persistence: Browser localStorage
- Testing: Vitest
- Version Control: Git and GitHub
- Deployment: Vercel

  ## System Architecture

The application follows a modular client-side architecture:

- Presentation Layer: React components for roster views,
  conflict management and employee management.
- Data Layer: Employee, brand, pod, process and assignment models.
- Scheduling Layer: Deterministic monthly roster generation.
- Validation Layer: Mandatory coverage and preference validation.
- Persistence Layer: Browser localStorage.
- Export Layer: CSV generation.

  ## Setup Instructions

### Prerequisites

- Node.js (version compatible with Vite 8)
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/bhumisurya/Smart-Roster-Management-System.git
```

Navigate to the project directory:

```bash
cd Smart-Roster-Management-System
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:5173 in your browser.

### Production Build

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

No environment variables are required for the current
client-side implementation.

## Testing and Code Quality

The scheduling engine includes unit tests using Vitest.

Run automated tests:

```bash
npx vitest run
```

Run lint checks:

```bash
npm run lint
```

Verify production build:

```bash
npm run build
```

## Assumptions

- Employee and brand information is fictional sample data.
- Employees are grouped into operational pods.
- Mandatory client coverage takes priority over preferred
  weekly-off days.
- Approved leaves and comp-offs are respected.
- Backup assignments require operations manager approval.
- Minimum staffing requirements are defined per brand-process.

## Current Limitations

- Data is persisted in browser localStorage rather than
  a centralized relational database.
- Cross-device synchronization and concurrent multi-user
  editing are not currently supported.
- The scheduling engine uses deterministic rules rather
  than a global optimization solver.

## Future Enhancements

- PostgreSQL database with backend API integration.
- Role-based authentication and authorization.
- Multi-user roster management.
- Fair weekly-off rotation across months.
- Advanced scheduling optimization.
- Automated notifications and approval workflows.
  
