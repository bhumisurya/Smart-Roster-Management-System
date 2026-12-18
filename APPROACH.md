# Approach Note — Smart Roster Management System

**Developed by:** Bhumika Suryawanshi  
**Assessment:** Datastraw Tech Internship Assessment

## 1. Problem & Solution Overview

Managing monthly rosters for a 34-employee D2C operations team across 15 brands, four operational pods and four business processes (`CS`, `ACC`, `Retention`, `NDR`) is a constraint-satisfaction problem—not a simple calendar UI.

The Smart Roster Management System models **brand operating calendars** independently from **employee schedules**, distinguishes **mandatory coverage** from **soft weekly-off preferences**, and provides **real-time conflict detection with ranked backup recommendations**.

The application also incorporates a **Grounded AI Roster Assistant** that enables operations managers to ask natural-language questions about coverage gaps, staffing conflicts, backup candidates and current roster status.

The objective is to simplify workforce scheduling while maintaining operational transparency, explainable decisions and managerial control.

## 2. Architecture & Key Decisions

### 2.1 Frontend-First Deterministic Engine

The application is built using React 19, TypeScript, Vite and Tailwind CSS.

A modular client-side architecture separates master data management, roster generation, validation, conflict resolution and AI-assisted operational queries.

Browser `localStorage` provides persistence and enables zero-configuration static deployment on platforms such as Vercel, Netlify and Cloudflare Pages.

### 2.2 Master Data & Resource Allocation

The application supports a realistic sample dataset consisting of:

- 34 employees across four operational pods.
- Four designated Pod Leads.
- 15 D2C brands.
- 12 single-resource brands (80%).
- Three multi-resource brands (20%).
- Four business processes: CS, ACC, Retention and NDR.

A many-to-many assignment model supports dedicated employees, shared resources, cross-brand specialists and overlapping process responsibilities.

The master data management interface provides CRUD operations for employees, brands, assignments and operating rules without requiring source-code changes.

### 2.3 Constraint Hierarchy

**Hard Constraints:**

- Employee availability and approved leaves.
- Planned leave (`PLANNED_LEAVE`).
- Comp-off (`COMP_OFF`).
- Unplanned leave (`UNPLANNED_LEAVE`).
- Brand/process operating calendars.
- Minimum staffing requirements (`minStaff`).

**Supported Operating Rules:**

- `365_DAYS`
- `DAILY_NO_HOLIDAYS`
- `NO_SUNDAYS_NO_HOLIDAYS`

**Soft Constraints:**

- Employee `preferredWeeklyOff`.
- Employee scheduling preferences.

Mandatory client coverage takes priority over preferred weekly-off days. When a preference cannot be accommodated, the system records a `WARNING` (`PREFERENCE_OVERRIDDEN`).

When mandatory coverage cannot be achieved, the validation engine generates a `CRITICAL` conflict.

### 2.4 Conflict Detection & Ranked Backup Recommendations

The validation engine independently evaluates staffing requirements for each operating brand-process.

Supported conflict types include:

- `COVERAGE_GAP`
- `INSUFFICIENT_STAFF`
- `NO_ASSIGNED_EMPLOYEE`
- `PREFERENCE_OVERRIDDEN`

Backup candidates are ranked based on employee availability, relevant skills, operational pod and role.

The recommendation logic prioritizes suitable same-pod resources, Float Specialists and Pod Leads.

The one-click **Assign Backup** functionality allows managers to apply a recommended backup and revalidate the roster.

### 2.5 Draft vs. Published Gate

Rosters initially remain in the `DRAFT` state.

A roster cannot transition to `PUBLISHED` while unresolved `CRITICAL` coverage conflicts exist.

Final publication remains under managerial control, ensuring that invalid schedules are not silently approved.

### 2.6 In-Place Change Handling

Applying an emergency leave, availability change or manual roster cell edit updates the affected employee and date.

The system reruns `validateRoster` to identify newly introduced conflicts while preserving unaffected schedules.

This approach avoids requiring managers to manually regenerate the complete monthly roster whenever an operational change occurs.

## 3. Grounded AI Roster Assistant

### 3.1 Objective

The Grounded AI Roster Assistant provides a natural-language interface for accessing operational roster information.

Instead of manually searching multiple roster views and conflict records, operations managers can ask questions and receive responses based on the current application state.

### 3.2 Implementation

The assistant is integrated through three primary files:

| File | Responsibility |
|---|---|
| `src/engine/aiAssistant.ts` | Operational query processing and grounded response generation |
| `src/components/AIAssistantPanel.tsx` | User-facing assistant interface |
| `src/App.tsx` | Integration with current roster and operational state |

The assistant uses available employee information, brand assignments, generated rosters, validation results and backup recommendations to answer supported operational questions.

### 3.3 Supported Capabilities

- Critical coverage gap identification.
- Pod-level conflict analysis.
- Backup candidate information.
- Current roster summaries.
- Staffing shortage analysis.
- Natural-language operational queries.

Example questions include:

- Which brands have critical coverage gaps?
- Which pod has the highest number of conflicts?
- Who are the available backup candidates?
- Give me a summary of the current roster.
- Which processes have insufficient staffing?

### 3.4 Grounding & Reliability

The assistant is grounded in current application data rather than generating unsupported operational information.

Mandatory scheduling decisions remain controlled by the deterministic scheduling and validation engine.

The assistant serves as a decision-support layer and does not independently override employee availability, minimum staffing requirements or managerial approval.

### 3.5 Why Combine Deterministic Scheduling with AI Assistance?

Deterministic algorithms provide predictable, repeatable and explainable scheduling decisions.

Natural-language assistance improves accessibility by allowing managers to retrieve operational information without manually inspecting every roster view.

Separating these responsibilities allows the application to provide a conversational interface while preserving the reliability of mandatory business constraints.

## 4. System Architecture

The application consists of the following layers:

| Layer | Responsibility |
|---|---|
| Presentation Layer | Dashboard, master data management, roster views and AI Assistant interface |
| Data Layer | Employees, brands, pods, processes, assignments and availability |
| Scheduling Layer | Deterministic monthly roster generation |
| Validation Layer | Minimum staffing checks and preference override detection |
| Conflict Resolution Layer | Ranked backup recommendations and one-click assignment |
| AI Assistant Layer | Grounded natural-language operational assistance |
| Persistence Layer | Browser localStorage |
| Export Layer | Monthly roster CSV generation |

## 5. Automation vs. Human Control

**Automated Processes:**

- Monthly roster generation.
- Operating calendar evaluation.
- Employee availability checks.
- Minimum staffing validation.
- Conflict detection.
- Preference override warnings.
- Backup candidate ranking.
- Revalidation after roster changes.
- Grounded operational query processing.

**Human-Controlled Processes:**

- Master data management.
- Leave-related decisions.
- Manual roster overrides.
- Backup employee selection.
- Conflict resolution decisions.
- Final roster publication.

Human control is retained because operational decisions may require consideration of employee workload, client priorities and business circumstances beyond the automated rules.

## 6. Testing & Deployment

The scheduling engine includes automated unit and scenario tests implemented using Vitest.

Previously reported results:

- Scheduling engine tests: 8/8 passed.
- Production build: Passed.

Verification commands:

    npx vitest run
    npm run lint
    npm run build

The application is deployed on Vercel using the GitHub repository.

**Live Application:**

https://smart-roster-management-systems.vercel.app/

**GitHub Repository:**

https://github.com/bhumisurya/Smart-Roster-Management-System

**Demo Video:**

https://drive.google.com/file/d/1B3WRKdziHTtXMjs-toeRsY92jzmMCJa6/view?usp=sharing

**Project Documentation:**

- [README.md](./README.md)
- [PROJECT_AUDIT_REPORT.md](./PROJECT_AUDIT_REPORT.md)
- [.env.example](./.env.example)

The latest AI Assistant revision requires separate functional verification in addition to the existing scheduling engine tests.

## 7. Current Limitations & Trade-offs

- The application uses browser `localStorage` instead of a centralized relational database.
- Cross-device synchronization and concurrent multi-user editing are not currently supported.
- The scheduling engine uses deterministic rules rather than a global optimization solver.
- Advanced workload balancing and shift compatibility validation remain areas for improvement.
- The AI Roster Assistant is limited to supported operational queries and available application state.
- Dedicated AI Assistant automated test coverage remains an area for improvement.

The frontend-first architecture simplifies deployment and demonstration but does not replace the need for centralized persistence in a production multi-user environment.

## 8. Future Enhancements

- PostgreSQL database integration.
- Backend REST API development.
- Role-based authentication and authorization.
- Concurrent multi-user roster management.
- Fair weekly-off rotation across months.
- Advanced scheduling and workload optimization.
- Improved backup resource ranking.
- Expanded grounded AI Assistant capabilities.
- Advanced operational analytics.
- Automated notifications and approval workflows.
- Dedicated AI Assistant unit and end-to-end tests.

## 9. Updated 3–5 Minute Demo Video Walkthrough Script

### 0:00–0:30 — Introduction & Dashboard

Introduce the Smart Roster Management System and explain its purpose.

Show the dashboard KPI cards displaying 34 employees, 15 D2C brands, four operational pods, critical coverage gaps and preference overrides.

### 0:30–0:55 — Master Data & Operating Rules

Open the Team, Brands & Rules section.

Demonstrate the employee dataset, operational pods, single-resource and multi-resource brands, process assignments and configurable operating calendars.

### 0:55–1:40 — Roster Generation & Five Views

Select a month and click Generate Roster.

Demonstrate:

- Company-wide view.
- Pod-wise view.
- Brand-wise view with daily coverage status.
- Process-wise view.
- Employee-wise view.

Explain how different stakeholders can access relevant scheduling information.

### 1:40–2:20 — Conflict Detection & Ranked Backups

Open Conflicts & Validation.

Inspect a critical coverage gap and a preference override warning.

Explain the difference between mandatory constraints and employee preferences.

Demonstrate ranked backup recommendations and the one-click Assign Backup feature.

### 2:20–3:00 — Dynamic Change Handling

Click Apply Change and simulate an employee's unplanned leave.

Show how the system immediately revalidates affected coverage requirements and identifies new conflicts without rebuilding the entire roster.

### 3:00–3:50 — Grounded AI Roster Assistant

Open the AI Roster Assistant.

Ask operational questions such as:

- Which brands have critical coverage gaps?
- Which pod has the highest number of conflicts?
- Who are the available backup candidates?
- Give me a summary of the current roster.

Demonstrate that responses reflect the current application state, including recent roster changes.

### 3:50–4:25 — Publication & CSV Export

Demonstrate that publication is blocked while critical conflicts remain.

If all critical conflicts have been resolved, publish the validated roster and demonstrate CSV export.

### 4:25–4:45 — Conclusion

Summarize the technology stack, deterministic scheduling engine, grounded AI Assistant and Vercel deployment.

Briefly explain the current localStorage persistence approach and future centralized database integration.

## 10. Conclusion

The Smart Roster Management System combines deterministic constraint-based scheduling, transparent conflict detection, ranked backup recommendations, dynamic roster revalidation and grounded natural-language operational assistance.

The application provides a practical foundation for workforce scheduling while preserving managerial control over critical operational decisions.

Its modular architecture supports future improvements in centralized persistence, scalability, resource optimization and AI-assisted operational analytics.

---

**Bhumika Suryawanshi**

Datastraw Tech Internship Assessment
