import React, { useState } from 'react';
import type { Employee, LeaveType } from '../types/roster';
import { getDaysInMonth } from '../engine/scheduler';
import { X, Zap } from 'lucide-react';

interface ChangeSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  month: string;
  employees: Employee[];
  onApplyLeaveChange: (employeeId: string, date: string, type: LeaveType, reason: string) => void;
}

export const ChangeSimulatorModal: React.FC<ChangeSimulatorModalProps> = ({
  isOpen,
  onClose,
  month,
  employees,
  onApplyLeaveChange,
}) => {
  const days = getDaysInMonth(month);
  const [employeeId, setEmployeeId] = useState(employees[1]?.id ?? employees[0]?.id ?? '');
  const [date, setDate] = useState(days[14] ?? days[0] ?? '');
  const [leaveType, setLeaveType] = useState<LeaveType>('UNPLANNED_LEAVE');
  const [reason, setReason] = useState('Emergency sick leave');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId || !date) return;
    onApplyLeaveChange(employeeId, date, leaveType, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-semibold text-slate-900">Apply Post-Roster Change</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-600">
          Simulate an employee becoming unavailable after the monthly roster has been generated. The system will
          update the roster in-place, re-validate all brand/process rules, flag any coverage gaps, and suggest
          available pod backups.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Employee</label>
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.role})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
            <select
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              {days.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Change Type</label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value as LeaveType)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
            >
              <option value="UNPLANNED_LEAVE">Unplanned Leave (Sick / Emergency)</option>
              <option value="PLANNED_LEAVE">Planned Leave</option>
              <option value="COMP_OFF">Approved Comp-Off</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Reason</label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-slate-900 hover:bg-slate-800"
            >
              Apply & Re-Validate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
