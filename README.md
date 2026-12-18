# Smart Roster Management System

A constraint-based, browser-based roster management application with a **Grounded AI Roster Assistant**, built for multi-brand D2C operations teams.

The system plans, generates, validates and manages monthly schedules across **34 employees**, **15 D2C brands**, **4 operational pods** and four business processes (`CS`, `ACC`, `Retention`, `NDR`).

It combines deterministic scheduling, intelligent backup recommendations and grounded natural-language operational assistance to simplify workforce management.

## Project Links

- **Live Application:** https://smart-roster-management-systems.vercel.app/
- **GitHub Repository:** https://github.com/bhumisurya/Smart-Roster-Management-System
- **Demo Video:** https://drive.google.com/file/d/1B3WRKdziHTtXMjs-toeRsY92jzmMCJa6/view?usp=sharing
- **Approach Note:** [APPROACH.md](./APPROACH.md)
- **Project Audit Report:** [PROJECT_AUDIT_REPORT.md](./PROJECT_AUDIT_REPORT.md)

## Features

### 1. Master Data Management & Realistic Sample Dataset

- 34 employees across four operational pods, each with a designated Pod Lead.
- 15 D2C brands consisting of 12 single-resource brands (80%) and three multi-resource brands (20%).
- Supports distinct and overlapping process assignments across Customer Support (CS), Abandoned Cart Conversion (ACC), Retention and Non-Delivery Report (NDR).
- Pre-seeded public holidays, planned leaves and comp-offs.
- CRUD operations for employees, brands, assignments and operating rules through the management interface.
- Modify operational data without changing the underlying source code.

### 2. Client-Specific Working Rules

Supports configurable per-brand and per-process operating calendars:

| Operating Rule | Description |
|---|---|
| `365_DAYS` | Operations on every calendar day |
| `DAILY_NO_HOLIDAYS` | Daily operations excluding public holidays |
| `NO_SUNDAYS_NO_HOLIDAYS` | Operations excluding Sundays and public holidays |

Each brand-process has configurable minimum staffing (`minStaff`) requirements.

The scheduling engine also supports leap-year-aware monthly calendar calculations.

### 3. Constraint-Based Roster Generation

- Automated monthly employee roster generation.
- Separates mandatory client coverage from employee weekly-off preferences.
- Respects approved leaves, comp-offs and employee availability.
- Prioritizes mandatory coverage over preferred weekly-off days.
- Generates `WARNING` notifications when employee preferences are overridden.
- Flags `CRITICAL` conflicts when mandatory staffing requirements cannot be satisfied.

### 4. Conflict Detection & Ranked Backup Recommendations

The validation engine identifies the following conflict types:

| Conflict Type | Severity |
|---|---|
| `COVERAGE_GAP` | CRITICAL |
| `INSUFFICIENT_STAFF` | CRITICAL |
| `NO_ASSIGNED_EMPLOYEE` | CRITICAL |
| `PREFERENCE_OVERRIDDEN` | WARNING |

Backup candidates are ranked based on:

- Employee availability.
- Relevant process skills.
- Same-pod resource availability.
- Float Specialist and Pod Lead roles.

The **Assign Backup** feature allows managers to apply recommended backup resources with one click and revalidate the roster.

### 5. Five Stakeholder Views

- **Company-Wide:** Complete organizational employee roster.
- **Pod-Wise:** Employee schedules grouped by operational pod.
- **Brand-Wise:** Brand-specific schedules with daily coverage status.
- **Process-Wise:** Staffing information across individual business processes.
- **Employee-Wise:** Individual employee schedules and availability.

### 6. Live Manual Editing & Post-Roster Change Handling

- Click individual roster cells to override an employee's daily status.
- Use **Apply Change** to simulate unplanned leave or emergency availability changes.
- Automatically revalidate the updated roster.
- Identify newly created coverage gaps without manually rebuilding the entire monthly schedule.

### 7. Grounded AI Roster Assistant

The application includes a Grounded AI Roster Assistant that allows operations managers to ask natural-language questions about the current roster and operational data.

The assistant uses live application state, including employee assignments, coverage information, conflict records and backup recommendations, to provide context-aware operational responses.

**Supported capabilities:**

- Identify brands with critical coverage gaps.
- Summarize current roster status.
- Identify pods with the highest number of conflicts.
- Recommend suitable backup employees.
- Explain staffing shortages.
- Provide operational insights based on available roster data.

**Example questions:**

- Which brands have critical coverage gaps?
- Which pod has the highest number of conflicts?
- Who can provide backup coverage?
- Give me a summary of the current roster.
- Which processes have insufficient staffing?

**Implementation files:**

- `src/engine/aiAssistant.ts` — Grounded query processing and response generation.
- `src/components/AIAssistantPanel.tsx` — Assistant user interface.
- `src/App.tsx` — Integration with current application state.

The assistant operates as a decision-support layer. Mandatory staffing validation and scheduling decisions remain controlled by the deterministic scheduling engine.

### 8. Draft / Published Approval Gate

- Supports Draft and Published roster states.
- Prevents roster publication while critical conflicts remain unresolved.
- Retains managerial control over final roster approval.
- Revalidates schedules following manual modifications and backup assignments.

### 9. CSV Export & Local Persistence

- Export monthly employee rosters to CSV.
- Persist application changes using browser `localStorage`.
- Retain locally stored schedules and operational data across browser refreshes.

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | React 19 |
| Programming Language | TypeScript |
| Styling | Tailwind CSS |
| Build Tool | Vite |
| Icons | Lucide React |
| Scheduling Engine | Deterministic constraint-based scheduling |
| AI Assistant | Grounded natural-language operational assistance |
| Data Persistence | Browser localStorage |
| Testing | Vitest |
| Version Control | Git and GitHub |
| Deployment | Vercel |

## System Architecture

The application follows a modular client-side architecture:

- **Presentation Layer:** React components for roster views, conflict management, employee management and the AI Roster Assistant.
- **Data Layer:** Employee, brand, pod, process and assignment models.
- **Scheduling Layer:** Deterministic monthly roster generation.
- **Validation Layer:** Mandatory coverage and employee preference validation.
- **Conflict Resolution Layer:** Ranked backup recommendations and one-click backup assignment.
- **AI Assistant Layer:** Grounded operational query processing using current application state.
- **Persistence Layer:** Browser localStorage.
- **Export Layer:** CSV generation.

## Project Structure

    Smart-Roster-Management-System/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── AIAssistantPanel.tsx
    │   │   ├── ChangeSimulatorModal.tsx
    │   │   ├── ConflictPanel.tsx
    │   │   ├── RosterGrid.tsx
    │   │   └── TeamAndBrandsPanel.tsx
    │   ├── data/
    │   │   └── sampleData.ts
    │   ├── engine/
    │   │   ├── aiAssistant.ts
    │   │   ├── scheduler.ts
    │   │   └── scheduler.test.ts
    │   ├── types/
    │   │   └── roster.ts
    │   ├── App.tsx
    │   └── main.tsx
    ├── .env.example
    ├── .gitignore
    ├── README.md
    ├── APPROACH.md
    ├── PROJECT_AUDIT_REPORT.md
    ├── package.json
    ├── package-lock.json
    └── vite.config.ts

## Scheduling Workflow

1. Load employee, brand, pod and assignment data.
2. Select the required month and year.
3. Evaluate client-specific operating calendars.
4. Apply approved leaves, comp-offs and employee availability.
5. Evaluate preferred weekly-off days.
6. Prioritize mandatory minimum staffing requirements.
7. Generate the monthly roster.
8. Validate brand-process coverage.
9. Identify critical conflicts and preference warnings.
10. Rank and recommend eligible backup resources.
11. Apply managerial changes and revalidate.
12. Publish the roster when critical conflicts are resolved.
13. Export the monthly roster to CSV.

The AI Roster Assistant provides operational insights throughout this workflow using the current application state.

## Setup Instructions

### Prerequisites

- Node.js compatible with Vite 8.
- npm.
- Git.

### Installation

Clone the repository:

    git clone https://github.com/bhumisurya/Smart-Roster-Management-System.git

Navigate to the project directory:

    cd Smart-Roster-Management-System

Install dependencies:

    npm install

Start the development server:

    npm run dev

Open the local application URL displayed in the terminal, typically:

http://localhost:5173/

### Environment Configuration

No mandatory environment variables are required for the current client-side implementation.

An `.env.example` file is included for reference and future backend integration.

### Production Build

    npm run build

### Preview Production Build

    npm run preview

## Testing and Code Quality

The scheduling engine includes automated unit tests using Vitest.

**Reported automated test results:**

| Metric | Result |
|---|---|
| Total Tests | 8 |
| Passed | 8 |
| Failed | 0 |
| Pass Rate | 100% |

Run automated tests:

    npx vitest run

Run lint checks:

    npm run lint

Verify production build:

    npm run build

Refer to [PROJECT_AUDIT_REPORT.md](./PROJECT_AUDIT_REPORT.md) for additional implementation and validation details.

## Tell Us How You Think

### 1. How did you model employees, brands, processes, pods, and their relationships?

- **Pods** group employees and brands under a `leadId` representing the Pod Lead.
- **Employees** belong to a `podId`, have `skills[]`, and a `preferredWeeklyOff` (0–6).
- **Brands** belong to a `podId` and contain an array of `BrandProcessRule`s (`process`, `operatingRule`, `minStaff`), decoupling brand operating calendars from individual employee schedules.
- **Assignments** form a many-to-many relationship between `employeeId`, `brandId` and `processes[]`, supporting single-resource brands, multi-resource brands and cross-brand specialists.

The master data management interface allows employees, brands, assignments and operating rules to be modified without changing the underlying source code.

### 2. How does your system generate a roster and determine whether it satisfies the required constraints?

`generateMonthlyRoster` iterates day-by-day through the selected month. It applies approved leaves first, evaluates assigned brand-process operating calendars, handles public holidays and checks whether granting an employee's `preferredWeeklyOff` would reduce staffing below `minStaff`.

`validateRoster` independently audits every operating brand-process on each day, flagging `CRITICAL` gaps (`COVERAGE_GAP`, `INSUFFICIENT_STAFF`, `NO_ASSIGNED_EMPLOYEE`) and `WARNING`s (`PREFERENCE_OVERRIDDEN`).

The application prevents final roster publication while critical conflicts remain unresolved.

### 3. How did you handle the difference between single-resource brands and brands with multiple employees?

Single-resource brands have one dedicated employee managing all assigned processes. If that employee becomes unavailable on a required operating day, the system identifies coverage gaps for the affected processes and recommends backup resources.

Multi-resource brands evaluate `workingEmployees.length < minStaff` per process, allowing employees to take weekly offs or approved leaves as long as the remaining resources satisfy minimum staffing requirements.

The many-to-many assignment model supports both distinct and overlapping process responsibilities.

### 4. What happens when an employee manages all processes for a brand but is unavailable on a required working day?

The system marks the employee as unavailable, such as `PLANNED_LEAVE` or `UNPLANNED_LEAVE`.

The validation engine flags critical coverage gaps for affected processes and ranks suitable backup candidates, prioritizing available Float Specialists, Pod Leads and skilled employees within the operational pod.

The operations manager can select a recommended employee using the one-click **Assign Backup** feature, after which the roster is revalidated.

The AI Roster Assistant can also provide operational information about coverage gaps and available backup candidates.

### 5. How does your system handle conflicting requirements or insufficient staffing?

The system separates mandatory constraints from employee preferences.

Mandatory coverage overrides soft preferences and generates `PREFERENCE_OVERRIDDEN` warnings.

Hard staffing shortfalls are surfaced as `CRITICAL` conflicts in the Conflicts & Validation tab, including affected brands, processes, dates and actionable backup recommendations.

If a critical conflict cannot be resolved, the roster remains in Draft status and cannot be published.

### 6. Which parts of the process did you automate, and which did you leave under human control? Why?

**Automated:**

- Monthly schedule generation.
- Holiday and operating-calendar filtering.
- Preference-versus-coverage arbitration.
- Minimum staffing validation.
- Conflict detection.
- Ranked backup candidate recommendations.
- Revalidation after roster changes.
- Grounded natural-language operational queries through the AI Roster Assistant.

**Human Control:**

- Employee and brand master data management.
- Leave-related decisions.
- Overriding individual roster cells.
- Selecting and assigning backup employees.
- Editing brand operating rules.
- Final roster publication.

Operational trade-offs require managerial judgment. The AI Assistant supports decision-making but does not independently override mandatory scheduling constraints.

### 7. If the company doubled its team and brand count, what would you change about your solution?

I would migrate application state from `localStorage` to a centralized relational backend using PostgreSQL and Prisma with optimistic locking.

I would introduce indexed data access, pagination or virtualization for the roster grid, and background workers for roster generation.

I would also introduce role-based access control, shared roster management and efficient operational data retrieval for the AI Roster Assistant.

For increasingly complex scheduling requirements, I would evaluate advanced constraint optimization algorithms.

### 8. If you had one additional week to work on this, what would you improve first?

My first priority would be implementing centralized database persistence and backend API integration to support shared roster management across users and devices.

Since one-click backup assignment is already implemented, I would improve backup ranking by considering workload balancing, shift compatibility and cross-brand responsibilities.

I would also introduce fair weekly-off rotation across months, expand the AI Roster Assistant's supported operational queries, increase automated test coverage and implement role-based approval workflows for Pod Leads.

## Assumptions

- Employee and brand information is fictional sample data.
- Employees are grouped into operational pods.
- Mandatory client coverage takes priority over preferred weekly-off days.
- Approved leaves and comp-offs are respected.
- Backup assignments require operations manager approval.
- Minimum staffing requirements are defined per brand-process.
- AI Assistant responses are grounded in available application state.
- Final scheduling and publication decisions remain under managerial control.

## Current Limitations

- Data is persisted in browser localStorage rather than a centralized relational database.
- Cross-device synchronization and concurrent multi-user editing are not currently supported.
- The scheduling engine uses deterministic rules rather than a global optimization solver.
- The AI Roster Assistant is limited to operational questions supported by its query logic and available application data.
- Advanced workload optimization and shift compatibility validation remain areas for further improvement.

## Future Enhancements

- PostgreSQL database with backend API integration.
- Role-based authentication and authorization.
- Multi-user roster management.
- Fair weekly-off rotation across months.
- Advanced scheduling and workload optimization.
- Enhanced backup resource ranking.
- Expanded grounded AI Roster Assistant capabilities.
- Advanced operational analytics and reporting.
- Automated notifications and approval workflows.
- Expanded automated and end-to-end testing.

## Author

**Bhumika Suryawanshi**

GitHub: https://github.com/bhumisurya

Developed as part of the Datastraw Tech Internship Assessment.
