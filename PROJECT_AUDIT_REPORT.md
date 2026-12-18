# Project Audit Report — Smart Roster Management System

**Developer:** Bhumika Suryawanshi  
**Assessment:** Datastraw Tech Internship Assessment  
**Deployment Platform:** Vercel  
**Project Status:** Implemented and Deployed

## 1. Requirement-by-Requirement Audit

| Requirement | Current Status | Evidence / File Path | Notes |
|---|---|---|---|
| Master Data (34 employees, 4 pods, 15 brands, 80/20 split) | IMPLEMENTED | `src/data/sampleData.ts`, `src/components/TeamAndBrandsPanel.tsx` | Full CRUD UI for employees, brands, rules and assignments |
| Client-Specific Working Rules (`365_DAYS`, `DAILY_NO_HOLIDAYS`, `NO_SUNDAYS_NO_HOLIDAYS`) | IMPLEMENTED AND TESTED | `src/engine/scheduler.ts`, `src/engine/scheduler.test.ts` | Brand/process calendars decoupled from employee schedules |
| Employee Availability, Leaves, Comp-Offs & Holidays | IMPLEMENTED | `src/engine/scheduler.ts`, `src/components/ChangeSimulatorModal.tsx` | Approved leaves respected during roster generation |
| Monthly Roster Generation (including Leap Year February) | IMPLEMENTED AND TESTED | `src/engine/scheduler.ts` (`generateMonthlyRoster`, `getDaysInMonth`) | Supports 28, 29, 30 and 31-day months |
| Hard vs. Soft Constraints | IMPLEMENTED | `src/engine/scheduler.ts` | Mandatory coverage overrides `preferredWeeklyOff` with `WARNING` |
| Conflict Detection & Validation | IMPLEMENTED | `src/engine/scheduler.ts`, `src/components/ConflictPanel.tsx` | Flags `COVERAGE_GAP`, `INSUFFICIENT_STAFF`, `NO_ASSIGNED_EMPLOYEE` and `PREFERENCE_OVERRIDDEN` |
| Ranked Backup Resource Recommendations & Reassignment | IMPLEMENTED | `src/engine/scheduler.ts`, `src/App.tsx`, `src/components/ConflictPanel.tsx` | Ranked candidates based on availability, pod and role; one-click Assign Backup |
| Single-Resource & Multi-Resource Brand Handling | IMPLEMENTED AND TESTED | `src/engine/scheduler.test.ts` (Scenarios A & C) | Independent per-process coverage evaluation |
| Five Mandatory Roster Views | IMPLEMENTED | `src/components/RosterGrid.tsx` | Company-wide, Pod-wise, Brand-wise, Process-wise and Employee-wise |
| Manual Roster Editing & Dynamic Revalidation | IMPLEMENTED | `src/components/RosterGrid.tsx`, `src/App.tsx`, `src/components/ChangeSimulatorModal.tsx` | Inline cell editing and post-roster change simulation |
| Roster Approval & Publishing Gate | IMPLEMENTED | `src/App.tsx` (`handlePublishRoster`) | DRAFT and PUBLISHED states; blocks publishing when `criticalCount > 0` |
| CSV Export & Local Persistence | IMPLEMENTED | `src/engine/scheduler.ts`, `src/App.tsx` | Downloads `roster-YYYY-MM.csv`; persists data in localStorage |
| Grounded AI Roster Assistant | IMPLEMENTED | `src/engine/aiAssistant.ts`, `src/components/AIAssistantPanel.tsx`, `src/App.tsx` | Natural-language operational assistance grounded in current application state |
| AI-Assisted Coverage Analysis | IMPLEMENTED | `src/engine/aiAssistant.ts` | Provides information about coverage gaps and staffing conflicts |
| AI-Assisted Pod Conflict Analysis | IMPLEMENTED | `src/engine/aiAssistant.ts` | Supports operational queries about pod-level conflicts |
| AI-Assisted Backup Recommendations | IMPLEMENTED | `src/engine/aiAssistant.ts` | Provides backup candidate information using existing roster data |
| AI-Assisted Roster Summaries | IMPLEMENTED | `src/engine/aiAssistant.ts` | Summarizes current roster and operational status |
| Documentation | IMPLEMENTED | `README.md`, `APPROACH.md`, `.env.example`, `PROJECT_AUDIT_REPORT.md` | Includes setup instructions, eight Datastraw questions, architecture and implementation details |
| Backend API & Centralized Database | NOT IMPLEMENTED | Browser localStorage | Current prototype uses client-side persistence for zero-configuration static deployment |
| Cloud Deployment | DEPLOYED | Vercel | Production application deployed with realistic sample data; latest revision requires deployment verification |

## 2. Grounded AI Roster Assistant Audit

### 2.1 Objective

The Grounded AI Roster Assistant provides natural-language operational assistance to operations managers, helping them understand roster information without manually navigating multiple stakeholder views and conflict records.

### 2.2 Implementation Components

| Component | File Path | Responsibility |
|---|---|---|
| AI Assistant Engine | `src/engine/aiAssistant.ts` | Processes supported operational queries and generates grounded responses |
| AI Assistant Interface | `src/components/AIAssistantPanel.tsx` | Provides the user-facing assistant interface |
| Application Integration | `src/App.tsx` | Connects the assistant with current roster and operational state |
| Scheduling Engine | `src/engine/scheduler.ts` | Provides deterministic scheduling and validation logic |

### 2.3 Supported Capabilities

- Natural-language operational queries.
- Identification of critical coverage gaps.
- Pod-level conflict analysis and rankings.
- Backup resource information.
- Roster status summaries.
- Operational insights based on current application data.

### 2.4 Example Queries

- Which brands have critical coverage gaps?
- Which pod has the highest number of conflicts?
- Who are the available backup candidates?
- Give me a summary of the current roster.
- Which processes have insufficient staffing?

### 2.5 Grounding and Reliability

The assistant uses available application state, including employee information, brand assignments, generated rosters, validation results and backup recommendations.

The deterministic scheduling engine remains responsible for enforcing mandatory staffing requirements and validating roster changes.

The assistant acts as a decision-support layer rather than an autonomous scheduling authority.

### 2.6 Human Control

Operations managers retain control over:

- Employee and brand management.
- Leave-related decisions.
- Manual roster changes.
- Backup employee selection.
- Conflict resolution.
- Final roster publication.

The assistant does not replace managerial approval or mandatory scheduling validation.

## 3. Automated Test & Build Results

### 3.1 Scheduling Engine Unit and Scenario Tests

Testing framework: Vitest

Test file: `src/engine/scheduler.test.ts`

Previously reported test results:

| Metric | Result |
|---|---|
| Total Tests | 8 |
| Passed | 8 |
| Failed | 0 |
| Pass Rate | 100% |

Run the automated tests:

    npx vitest run

### 3.2 Production Build

Previously reported production build result: PASSED.

Build pipeline:

    tsc -b && vite build

Run production build verification:

    npm run build

Production output directory: `dist/`

### 3.3 Code Quality

Run lint checks:

    npm run lint

### 3.4 Latest Revision Verification

The existing 8/8 automated test result applies to the reported scheduling engine test suite.

The latest revision containing the AI Roster Assistant should be verified by rerunning the automated tests, lint checks and production build.

Dedicated AI Assistant test coverage is not established by the existing scheduling engine test results.

## 4. AI Assistant Functional Validation Checklist

| Test ID | Test Scenario | Expected Result | Verification Status |
|---|---|---|---|
| AI-01 | Open AI Roster Assistant | Assistant interface loads correctly | To verify |
| AI-02 | Query critical coverage gaps | Returns relevant current coverage information | To verify |
| AI-03 | Query pod conflict rankings | Returns rankings based on current conflict records | To verify |
| AI-04 | Query backup candidates | Returns relevant backup information | To verify |
| AI-05 | Request roster summary | Returns current roster statistics | To verify |
| AI-06 | Apply emergency leave and query again | Responses reflect updated application state | To verify |
| AI-07 | Assign backup and query coverage | Responses reflect revalidated coverage | To verify |
| AI-08 | Submit an unsupported question | Handles unsupported queries without inventing roster data | To verify |
| AI-09 | Refresh application | Assistant operates with restored application state | To verify |
| AI-10 | Test deployed application | Assistant functions in the Vercel production environment | To verify |

## 5. System Architecture Audit

The application follows a modular client-side architecture consisting of:

- **Presentation Layer:** React components for roster management, master data management, conflict resolution and AI assistance.
- **Data Layer:** Structured TypeScript models for employees, brands, pods, processes and assignments.
- **Scheduling Layer:** Deterministic constraint-based monthly roster generation.
- **Validation Layer:** Process-level staffing validation and preference override detection.
- **Conflict Resolution Layer:** Ranked backup recommendations and one-click assignment.
- **AI Assistant Layer:** Grounded natural-language operational query processing.
- **Persistence Layer:** Browser localStorage.
- **Export Layer:** CSV generation and download.

The separation of scheduling, validation and assistant logic improves maintainability and keeps mandatory operational constraints independent of natural-language assistance.

## 6. Deployment Audit

| Component | Details |
|---|---|
| Hosting Platform | Vercel |
| Framework | Vite |
| Production Branch | `main` |
| Build Command | `npm run build` |
| Output Directory | `dist/` |
| Mandatory Environment Variables | None for the current client-side implementation |
| Data Persistence | Browser localStorage |
| Deployment Type | Static client-side application |

### Live Application

https://smart-roster-management-systems.vercel.app/

### GitHub Repository

https://github.com/bhumisurya/Smart-Roster-Management-System

### Demo Video

https://drive.google.com/file/d/1B3WRKdziHTtXMjs-toeRsY92jzmMCJa6/view?usp=sharing

### Documentation

- [README.md](./README.md)
- [APPROACH.md](./APPROACH.md)
- [Environment Configuration](./.env.example)

## 7. Current Limitations

- A centralized relational database and backend API are not implemented.
- Application state is stored in browser localStorage.
- Cross-device synchronization is not currently supported.
- Concurrent multi-user roster editing is not available.
- Role-based authentication and authorization are not implemented.
- Scheduling uses deterministic rules rather than a global optimization solver.
- Advanced workload balancing and shift compatibility validation remain areas for improvement.
- The AI Roster Assistant is limited to supported operational queries and available application data.
- Dedicated automated tests for the AI Roster Assistant remain an area for improvement.

## 8. Future Enhancements

- PostgreSQL database integration.
- Backend REST API development.
- Role-based authentication and authorization.
- Concurrent multi-user roster management.
- Fair weekly-off rotation across months.
- Advanced constraint optimization.
- Improved backup ranking using employee workload and shift compatibility.
- Expanded grounded AI Assistant query capabilities.
- Advanced operational reporting and analytics.
- Automated notifications and approval workflows.
- Dedicated AI Assistant unit tests and end-to-end testing.

## 9. Summary

The Smart Roster Management System implements the core roster generation, employee availability management, process-level staffing validation, conflict detection, ranked backup recommendations, five stakeholder-specific views, manual roster editing, dynamic revalidation, publishing controls and CSV export.

The addition of the Grounded AI Roster Assistant enhances operational decision support by allowing managers to query current roster information, coverage gaps, pod conflicts and backup resources through natural-language questions.

The scheduling engine has a previously reported automated test result of 8/8 passing, and the application has been deployed on Vercel.

The current implementation is a functional client-side prototype. Centralized database integration remains an outstanding requirement for a complete multi-user workforce management solution.

Final verification of the latest AI Assistant revision, including automated tests, production build and deployed functionality, should be completed before assessment submission.

---

**Developed by Bhumika Suryawanshi**

Datastraw Tech Internship Assessment
