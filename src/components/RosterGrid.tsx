import React, { useState } from 'react';
import type {
  Assignment,
  Brand,
  DayStatus,
  Employee,
  MonthlyRoster,
  Pod,
  PublicHoliday,
} from '../types/roster';
import {
  DAY_NAMES,
  entryKey,
  getDayOfWeek,
  getDaysInMonth,
  isProcessOperatingOnDate,
} from '../engine/scheduler';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

export type RosterViewMode = 'COMPANY' | 'POD' | 'BRAND' | 'PROCESS' | 'EMPLOYEE';

interface RosterGridProps {
  roster: MonthlyRoster;
  employees: Employee[];
  brands: Brand[];
  pods: Pod[];
  assignments: Assignment[];
  holidays: PublicHoliday[];
  processesCatalog: string[];
  onUpdateEntry: (employeeId: string, date: string, newStatus: DayStatus) => void;
}

const STATUS_BADGE: Record<DayStatus, { label: string; cls: string; title: string }> = {
  WORK: { label: 'W', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200', title: 'Working' },
  WEEKLY_OFF: { label: 'WO', cls: 'bg-slate-100 text-slate-600 border-slate-200', title: 'Weekly Off' },
  PUBLIC_HOLIDAY: { label: 'PH', cls: 'bg-indigo-100 text-indigo-700 border-indigo-200', title: 'Public Holiday' },
  PLANNED_LEAVE: { label: 'PL', cls: 'bg-amber-100 text-amber-800 border-amber-200', title: 'Planned Leave' },
  COMP_OFF: { label: 'CO', cls: 'bg-cyan-100 text-cyan-800 border-cyan-200', title: 'Comp-Off' },
  UNPLANNED_LEAVE: { label: 'UL', cls: 'bg-rose-100 text-rose-800 border-rose-200', title: 'Unplanned Leave' },
};

const ALL_STATUSES: DayStatus[] = [
  'WORK',
  'WEEKLY_OFF',
  'PLANNED_LEAVE',
  'COMP_OFF',
  'UNPLANNED_LEAVE',
  'PUBLIC_HOLIDAY',
];

export const RosterGrid: React.FC<RosterGridProps> = ({
  roster,
  employees,
  brands,
  pods,
  assignments,
  holidays,
  processesCatalog,
  onUpdateEntry,
}) => {
  const [viewMode, setViewMode] = useState<RosterViewMode>('COMPANY');
  const [selectedPodId, setSelectedPodId] = useState<string>(pods[0]?.id ?? '');
  const [selectedBrandId, setSelectedBrandId] = useState<string>(brands[0]?.id ?? '');
  const [selectedProcess, setSelectedProcess] = useState<string>(processesCatalog[0] ?? 'CS');
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(employees[0]?.id ?? '');
  const [editingCell, setEditingCell] = useState<{ employeeId: string; date: string } | null>(null);

  const days = getDaysInMonth(roster.month);

  const filteredEmployees = (() => {
    if (viewMode === 'COMPANY') return employees;
    if (viewMode === 'POD') return employees.filter((e) => e.podId === selectedPodId);
    if (viewMode === 'BRAND') {
      const brandEmpIds = new Set(
        assignments.filter((a) => a.brandId === selectedBrandId).map((a) => a.employeeId)
      );
      return employees.filter((e) => brandEmpIds.has(e.id));
    }
    if (viewMode === 'PROCESS') {
      const procEmpIds = new Set(
        assignments.filter((a) => a.processes.includes(selectedProcess)).map((a) => a.employeeId)
      );
      return employees.filter((e) => procEmpIds.has(e.id));
    }
    if (viewMode === 'EMPLOYEE') {
      return employees.filter((e) => e.id === selectedEmployeeId);
    }
    return employees;
  })();

  const selectedBrand = brands.find((b) => b.id === selectedBrandId);
  const selectedEmployee = employees.find((e) => e.id === selectedEmployeeId);

  return (
    <div className="space-y-4">
      {/* View Mode Tabs & Sub-filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'COMPANY', label: 'Company-Wide' },
              { id: 'POD', label: 'Pod-Wise' },
              { id: 'BRAND', label: 'Brand-Wise' },
              { id: 'PROCESS', label: 'Process-Wise' },
              { id: 'EMPLOYEE', label: 'Employee-Wise' },
            ] as { id: RosterViewMode; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setViewMode(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {viewMode === 'POD' && (
            <select
              value={selectedPodId}
              onChange={(e) => setSelectedPodId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {pods.map((p) => {
                const lead = employees.find((e) => e.id === p.leadId);
                return (
                  <option key={p.id} value={p.id}>
                    {p.name} (Lead: {lead?.name ?? 'N/A'})
                  </option>
                );
              })}
            </select>
          )}

          {viewMode === 'BRAND' && (
            <select
              value={selectedBrandId}
              onChange={(e) => setSelectedBrandId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}

          {viewMode === 'PROCESS' && (
            <select
              value={selectedProcess}
              onChange={(e) => setSelectedProcess(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {processesCatalog.map((proc) => (
                <option key={proc} value={proc}>
                  {proc}
                </option>
              ))}
            </select>
          )}

          {viewMode === 'EMPLOYEE' && (
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm bg-white"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.role})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Brand-wise Coverage Summary Banner */}
      {viewMode === 'BRAND' && selectedBrand && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900">{selectedBrand.name} — Process Rules & Daily Coverage</h3>
              <p className="text-xs text-slate-500">
                Pod: {pods.find((p) => p.id === selectedBrand.podId)?.name} | Assigned Staff: {filteredEmployees.length}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {selectedBrand.processes.map((proc) => {
              const gapDays = days.filter((d) => {
                if (!isProcessOperatingOnDate(proc.operatingRule, d, holidays)) return false;
                const workingCount = assignments
                  .filter((a) => a.brandId === selectedBrand.id && a.processes.includes(proc.process))
                  .filter((a) => roster.entries[entryKey(a.employeeId, d)]?.status === 'WORK').length;
                return workingCount < proc.minStaff;
              });

              return (
                <div
                  key={proc.process}
                  className={`p-3 rounded-lg border ${
                    gapDays.length > 0
                      ? 'bg-rose-50 border-rose-200'
                      : 'bg-emerald-50 border-emerald-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900">{proc.process}</span>
                    {gapDays.length > 0 ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
                        <AlertTriangle className="w-3.5 h-3.5" /> {gapDays.length} gap day(s)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> 100% Covered
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    Rule: <span className="font-medium">{proc.operatingRule.replace(/_/g, ' ')}</span> | Min Staff: {proc.minStaff}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Employee-wise Summary Banner */}
      {viewMode === 'EMPLOYEE' && selectedEmployee && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{selectedEmployee.name}</h3>
            <p className="text-xs text-slate-500">
              {selectedEmployee.role} • {pods.find((p) => p.id === selectedEmployee.podId)?.name} • Preferred Off: {DAY_NAMES[selectedEmployee.preferredWeeklyOff]}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            {ALL_STATUSES.map((st) => {
              const count = days.filter(
                (d) => roster.entries[entryKey(selectedEmployee.id, d)]?.status === st
              ).length;
              if (count === 0) return null;
              return (
                <div key={st} className={`px-2.5 py-1 rounded-md border font-medium ${STATUS_BADGE[st].cls}`}>
                  {STATUS_BADGE[st].title}: {count}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 px-1">
        <span className="font-medium text-slate-700">Legend (Click any cell to edit):</span>
        {ALL_STATUSES.map((st) => (
          <span key={st} className="inline-flex items-center gap-1">
            <span className={`px-1.5 py-0.5 rounded border font-semibold ${STATUS_BADGE[st].cls}`}>
              {STATUS_BADGE[st].label}
            </span>
            <span>{STATUS_BADGE[st].title}</span>
          </span>
        ))}
      </div>

      {/* Main Roster Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="sticky left-0 z-10 bg-slate-50 text-left px-3 py-2.5 font-semibold text-slate-700 min-w-[200px] border-r border-slate-200">
                Employee ({filteredEmployees.length})
              </th>
              {days.map((d) => {
                const dow = getDayOfWeek(d);
                const isSun = dow === 0;
                const holiday = holidays.find((h) => h.date === d);
                return (
                  <th
                    key={d}
                    title={holiday ? `Public Holiday: ${holiday.name}` : d}
                    className={`px-1.5 py-2 text-center font-medium min-w-[36px] border-r border-slate-100 ${
                      holiday
                        ? 'bg-indigo-50 text-indigo-700'
                        : isSun
                        ? 'bg-slate-100 text-slate-600'
                        : 'text-slate-600'
                    }`}
                  >
                    <div>{d.slice(8)}</div>
                    <div className="text-[10px] opacity-75">{DAY_NAMES[dow]}</div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredEmployees.map((emp) => {
              const empBrands = assignments
                .filter((a) => a.employeeId === emp.id)
                .map((a) => brands.find((b) => b.id === a.brandId)?.name)
                .filter(Boolean);

              return (
                <tr key={emp.id} className="hover:bg-slate-50/70">
                  <td className="sticky left-0 z-10 bg-white px-3 py-2 border-r border-slate-200">
                    <div className="font-medium text-slate-900 flex items-center gap-1.5">
                      {emp.name}
                      {emp.isPodLead && (
                        <span className="px-1.5 py-0.5 text-[10px] bg-purple-100 text-purple-700 rounded font-semibold">
                          Lead
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate max-w-[190px]" title={empBrands.join(', ')}>
                      {empBrands.length > 0 ? empBrands.join(', ') : emp.role}
                    </div>
                  </td>

                  {days.map((d) => {
                    const entry = roster.entries[entryKey(emp.id, d)];
                    const status: DayStatus = entry?.status ?? 'WORK';
                    const badge = STATUS_BADGE[status];
                    const isEditing =
                      editingCell?.employeeId === emp.id && editingCell?.date === d;

                    return (
                      <td key={d} className="p-1 text-center border-r border-slate-100 relative">
                        {isEditing ? (
                          <select
                            autoFocus
                            value={status}
                            onBlur={() => setEditingCell(null)}
                            onChange={(e) => {
                              onUpdateEntry(emp.id, d, e.target.value as DayStatus);
                              setEditingCell(null);
                            }}
                            className="w-12 text-[11px] border border-slate-400 rounded bg-white py-0.5"
                          >
                            {ALL_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {STATUS_BADGE[st].label}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <button
                            onClick={() => setEditingCell({ employeeId: emp.id, date: d })}
                            title={`${emp.name} on ${d}: ${badge.title}${
                              entry?.isManualOverride ? ' (Manual Override)' : ''
                            } — Click to edit`}
                            className={`w-7 h-6 rounded border text-[11px] font-semibold inline-flex items-center justify-center transition-transform hover:scale-105 ${
                              badge.cls
                            } ${entry?.isManualOverride ? 'ring-2 ring-blue-500 ring-offset-1' : ''}`}
                          >
                            {badge.label}
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
