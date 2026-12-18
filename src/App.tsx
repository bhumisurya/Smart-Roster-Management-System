import { useEffect, useState } from 'react';
import type {
  AppState,
  Assignment,
  Brand,
  DayStatus,
  Employee,
  LeaveType,
  OperatingRule,
} from './types/roster';
import { INITIAL_STATE } from './data/sampleData';
import {
  entryKey,
  exportRosterToCSV,
  generateMonthlyRoster,
  validateRoster,
} from './engine/scheduler';
import { RosterGrid } from './components/RosterGrid';
import { ConflictPanel } from './components/ConflictPanel';
import { TeamAndBrandsPanel } from './components/TeamAndBrandsPanel';
import { ChangeSimulatorModal } from './components/ChangeSimulatorModal';
import { AIAssistantPanel } from './components/AIAssistantPanel';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Download,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Users,
  Zap,
} from 'lucide-react';

const STORAGE_KEY = 'smart_roster_system_v1';

function loadInitialState(): AppState {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as AppState;
      if (parsed && parsed.employees?.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const roster = generateMonthlyRoster(
    INITIAL_STATE.selectedMonth,
    INITIAL_STATE.employees,
    INITIAL_STATE.brands,
    INITIAL_STATE.assignments,
    INITIAL_STATE.leaves,
    INITIAL_STATE.holidays
  );
  return { ...INITIAL_STATE, roster };
}

export function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<'ROSTER' | 'CONFLICTS' | 'MANAGE' | 'AI'>('ROSTER');
  const [isChangeModalOpen, setIsChangeModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const handleGenerateRoster = (monthOverride?: string) => {
    const targetMonth = monthOverride ?? state.selectedMonth;
    if (!targetMonth || !/^\d{4}-\d{2}$/.test(targetMonth)) return;
    const newRoster = generateMonthlyRoster(
      targetMonth,
      state.employees,
      state.brands,
      state.assignments,
      state.leaves,
      state.holidays
    );
    setState((prev) => ({
      ...prev,
      selectedMonth: targetMonth,
      roster: newRoster,
    }));
    const gaps = newRoster.conflicts.filter((c) => c.severity === 'CRITICAL').length;
    showToast(`Generated ${targetMonth} roster for ${state.employees.length} employees (${gaps} critical gap${gaps === 1 ? '' : 's'}).`);
  };

  const handleUpdateEntry = (employeeId: string, date: string, newStatus: DayStatus) => {
    if (!state.roster) return;
    const key = entryKey(employeeId, date);
    const existing = state.roster.entries[key];
    if (!existing) return;

    const updatedEntries = {
      ...state.roster.entries,
      [key]: {
        ...existing,
        status: newStatus,
        isManualOverride: true,
      },
    };

    const updatedConflicts = validateRoster(
      state.roster.month,
      updatedEntries,
      state.employees,
      state.brands,
      state.assignments,
      state.holidays
    );

    setState((prev) => ({
      ...prev,
      roster: {
        ...prev.roster!,
        entries: updatedEntries,
        conflicts: updatedConflicts,
      },
    }));
  };

  const handleApplyLeaveChange = (
    employeeId: string,
    date: string,
    type: LeaveType,
    reason: string
  ) => {
    const newLeave = {
      id: `lv-${Date.now()}`,
      employeeId,
      date,
      type,
      status: 'APPROVED' as const,
      reason,
    };

    setState((prev) => {
      const updatedLeaves = [...prev.leaves, newLeave];
      if (!prev.roster) return { ...prev, leaves: updatedLeaves };

      const key = entryKey(employeeId, date);
      const existing = prev.roster.entries[key];
      const updatedEntries = existing
        ? {
            ...prev.roster.entries,
            [key]: {
              ...existing,
              status: type as DayStatus,
              isManualOverride: true,
              note: reason,
            },
          }
        : prev.roster.entries;

      const updatedConflicts = validateRoster(
        prev.roster.month,
        updatedEntries,
        prev.employees,
        prev.brands,
        prev.assignments,
        prev.holidays
      );

      return {
        ...prev,
        leaves: updatedLeaves,
        roster: {
          ...prev.roster,
          entries: updatedEntries,
          conflicts: updatedConflicts,
        },
      };
    });

    setActiveTab('CONFLICTS');
  };

  const handleAssignBackup = (
    employeeId: string,
    brandId: string,
    process: string,
    date: string
  ) => {
    setState((prev) => {
      if (!prev.roster) return prev;
      const existingAsg = prev.assignments.find(
        (a) => a.employeeId === employeeId && a.brandId === brandId
      );
      const updatedAssignments = existingAsg
        ? prev.assignments.map((a) =>
            a.id === existingAsg.id && !a.processes.includes(process)
              ? { ...a, processes: [...a.processes, process] }
              : a
          )
        : [
            ...prev.assignments,
            {
              id: `asg-backup-${Date.now()}`,
              employeeId,
              brandId,
              processes: [process],
              isPrimary: false,
            },
          ];

      const key = entryKey(employeeId, date);
      const existingEntry = prev.roster.entries[key];
      const updatedEntries = existingEntry
        ? {
            ...prev.roster.entries,
            [key]: {
              ...existingEntry,
              status: 'WORK' as DayStatus,
              isManualOverride: true,
              note: `Backup coverage for ${process}`,
            },
          }
        : prev.roster.entries;

      const updatedConflicts = validateRoster(
        prev.roster.month,
        updatedEntries,
        prev.employees,
        prev.brands,
        updatedAssignments,
        prev.holidays
      );

      return {
        ...prev,
        assignments: updatedAssignments,
        roster: {
          ...prev.roster,
          status: 'DRAFT',
          entries: updatedEntries,
          conflicts: updatedConflicts,
        },
      };
    });
  };

  const handlePublishRoster = () => {
    if (!state.roster) return;
    if (criticalCount > 0) {
      alert(
        `Cannot publish roster: ${criticalCount} critical coverage gap(s) remain unresolved. Please resolve all critical conflicts first.`
      );
      setActiveTab('CONFLICTS');
      return;
    }
    setState((prev) => ({
      ...prev,
      roster: prev.roster
        ? { ...prev.roster, status: 'PUBLISHED', publishedAt: new Date().toISOString() }
        : null,
    }));
  };

  const handleExportCSV = () => {
    if (!state.roster) return;
    const csv = exportRosterToCSV(state.roster, state.employees, state.brands, state.pods);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `roster-${state.roster.month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    const roster = generateMonthlyRoster(
      INITIAL_STATE.selectedMonth,
      INITIAL_STATE.employees,
      INITIAL_STATE.brands,
      INITIAL_STATE.assignments,
      INITIAL_STATE.leaves,
      INITIAL_STATE.holidays
    );
    setState({ ...INITIAL_STATE, roster });
  };

  const criticalCount =
    state.roster?.conflicts.filter((c) => c.severity === 'CRITICAL').length ?? 0;
  const warningCount =
    state.roster?.conflicts.filter((c) => c.severity === 'WARNING').length ?? 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                Smart Roster Management System
              </h1>
              {state.roster && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    state.roster.status === 'PUBLISHED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {state.roster.status}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">
              Multi-Brand D2C Operations • Constraint-Based Scheduling & Conflict Detection
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200">
              <Calendar className="w-4 h-4 text-slate-500" />
              <input
                type="month"
                value={state.selectedMonth}
                onChange={(e) => handleGenerateRoster(e.target.value)}
                className="bg-transparent text-sm font-medium text-slate-800 focus:outline-none"
              />
            </div>

            <button
              onClick={() => handleGenerateRoster()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Generate Roster
            </button>

            <button
              onClick={() => setIsChangeModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 transition-colors"
            >
              <Zap className="w-4 h-4" /> Apply Change
            </button>

            <button
              onClick={handlePublishRoster}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                criticalCount > 0
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
              title={
                criticalCount > 0
                  ? 'Resolve all critical conflicts before publishing'
                  : 'Publish validated roster'
              }
            >
              <CheckCircle2 className="w-4 h-4" /> Publish
            </button>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>

            <button
              onClick={handleReset}
              title="Reset to default sample dataset"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border border-slate-300 text-slate-600 rounded-lg text-sm hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {toastMessage && (
          <div className="bg-slate-900 text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-md flex items-center justify-between">
            <span>{toastMessage}</span>
            <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white ml-4">
              ✕
            </button>
          </div>
        )}
        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Total Employees</span>
              <Users className="w-4 h-4 text-slate-400" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{state.employees.length}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">Across {state.pods.length} operational pods</div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Active D2C Brands</span>
              <Calendar className="w-4 h-4 text-slate-400" />
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1">{state.brands.length}</div>
            <div className="text-[11px] text-slate-500 mt-0.5">80% single-resource, 20% multi</div>
          </div>

          <div
            onClick={() => setActiveTab('CONFLICTS')}
            className={`p-4 rounded-xl border shadow-sm cursor-pointer transition-colors ${
              criticalCount > 0
                ? 'bg-rose-50 border-rose-200 hover:bg-rose-100/70'
                : 'bg-emerald-50 border-emerald-200'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-medium">
              <span className={criticalCount > 0 ? 'text-rose-700' : 'text-emerald-700'}>
                Critical Coverage Gaps
              </span>
              <AlertCircle className={`w-4 h-4 ${criticalCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`} />
            </div>
            <div className={`text-2xl font-bold mt-1 ${criticalCount > 0 ? 'text-rose-900' : 'text-emerald-900'}`}>
              {criticalCount}
            </div>
            <div className={`text-[11px] mt-0.5 ${criticalCount > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
              {criticalCount > 0 ? 'Click to inspect & resolve' : 'All required days covered'}
            </div>
          </div>

          <div
            onClick={() => setActiveTab('CONFLICTS')}
            className="bg-amber-50/70 p-4 rounded-xl border border-amber-200 shadow-sm cursor-pointer hover:bg-amber-100/60"
          >
            <div className="flex items-center justify-between text-amber-800 text-xs font-medium">
              <span>Preference Overrides</span>
              <ShieldAlert className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-bold text-amber-900 mt-1">{warningCount}</div>
            <div className="text-[11px] text-amber-700 mt-0.5">Mandatory coverage prioritized</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 flex gap-6">
          <button
            onClick={() => setActiveTab('ROSTER')}
            className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'ROSTER'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Roster Views
          </button>
          <button
            onClick={() => setActiveTab('CONFLICTS')}
            className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors inline-flex items-center gap-2 ${
              activeTab === 'CONFLICTS'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Conflicts & Validation
            {criticalCount > 0 && (
              <span className="px-2 py-0.5 text-xs rounded-full bg-rose-600 text-white">
                {criticalCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('MANAGE')}
            className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'MANAGE'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            Team, Brands & Rules
          </button>
          <button
            onClick={() => setActiveTab('AI')}
            className={`pb-2.5 text-sm font-semibold border-b-2 transition-colors ${
              activeTab === 'AI'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            AI Assistant
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'ROSTER' && state.roster && (
          <RosterGrid
            roster={state.roster}
            employees={state.employees}
            brands={state.brands}
            pods={state.pods}
            assignments={state.assignments}
            holidays={state.holidays}
            processesCatalog={state.processesCatalog}
            onUpdateEntry={handleUpdateEntry}
          />
        )}

        {activeTab === 'CONFLICTS' && state.roster && (
          <ConflictPanel
            conflicts={state.roster.conflicts}
            onAssignBackup={handleAssignBackup}
          />
        )}

        {activeTab === 'AI' && <AIAssistantPanel state={state} />}

        {activeTab === 'MANAGE' && (
          <TeamAndBrandsPanel
            pods={state.pods}
            employees={state.employees}
            brands={state.brands}
            assignments={state.assignments}
            processesCatalog={state.processesCatalog}
            onAddEmployee={(emp: Employee) =>
              setState((prev) => ({ ...prev, employees: [...prev.employees, emp] }))
            }
            onRemoveEmployee={(id: string) =>
              setState((prev) => ({
                ...prev,
                employees: prev.employees.filter((e) => e.id !== id),
                assignments: prev.assignments.filter((a) => a.employeeId !== id),
              }))
            }
            onAddBrand={(brand: Brand) =>
              setState((prev) => ({ ...prev, brands: [...prev.brands, brand] }))
            }
            onUpdateBrandRule={(brandId: string, process: string, rule: OperatingRule, minStaff: number) =>
              setState((prev) => ({
                ...prev,
                brands: prev.brands.map((b) =>
                  b.id === brandId
                    ? {
                        ...b,
                        processes: b.processes.map((p) =>
                          p.process === process ? { ...p, operatingRule: rule, minStaff } : p
                        ),
                      }
                    : b
                ),
              }))
            }
            onAddAssignment={(asg: Assignment) =>
              setState((prev) => ({ ...prev, assignments: [...prev.assignments, asg] }))
            }
            onRemoveAssignment={(id: string) =>
              setState((prev) => ({
                ...prev,
                assignments: prev.assignments.filter((a) => a.id !== id),
              }))
            }
          />
        )}
      </main>

      <ChangeSimulatorModal
        isOpen={isChangeModalOpen}
        onClose={() => setIsChangeModalOpen(false)}
        month={state.selectedMonth}
        employees={state.employees}
        onApplyLeaveChange={handleApplyLeaveChange}
      />
    </div>
  );
}

export default App;
