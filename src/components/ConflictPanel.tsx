import React, { useState } from 'react';
import type { RosterConflict } from '../types/roster';
import { AlertCircle, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ConflictPanelProps {
  conflicts: RosterConflict[];
  onAssignBackup?: (employeeId: string, brandId: string, process: string, date: string) => void;
}

export const ConflictPanel: React.FC<ConflictPanelProps> = ({ conflicts, onAssignBackup }) => {
  const [filter, setFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING'>('ALL');

  const criticalCount = conflicts.filter((c) => c.severity === 'CRITICAL').length;
  const warningCount = conflicts.filter((c) => c.severity === 'WARNING').length;

  const visible = conflicts.filter((c) => (filter === 'ALL' ? true : c.severity === filter));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Conflict Detection & Validation</h2>
          <p className="text-xs text-slate-500">
            Mandatory client coverage constraints are distinguished from employee weekly-off preferences.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              filter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            All ({conflicts.length})
          </button>
          <button
            onClick={() => setFilter('CRITICAL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              filter === 'CRITICAL' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-700'
            }`}
          >
            Critical Gaps ({criticalCount})
          </button>
          <button
            onClick={() => setFilter('WARNING')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
              filter === 'WARNING' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-700'
            }`}
          >
            Preference Overrides ({warningCount})
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-emerald-900">No conflicts in this category!</p>
          <p className="text-xs text-emerald-700 mt-1">All mandatory coverage requirements are satisfied.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visible.map((c) => (
            <div
              key={c.id}
              className={`p-3.5 rounded-xl border flex items-start gap-3 ${
                c.severity === 'CRITICAL'
                  ? 'bg-rose-50/70 border-rose-200'
                  : 'bg-amber-50/70 border-amber-200'
              }`}
            >
              {c.severity === 'CRITICAL' ? (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      c.severity === 'CRITICAL'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.severity} • {c.type.replace(/_/g, ' ')}
                  </span>
                  <span className="text-xs font-medium text-slate-600">{c.date}</span>
                </div>
                <p className="text-sm font-medium text-slate-900 mt-1">{c.message}</p>
                {c.suggestedResolution && (
                  <p className="text-xs text-slate-600 mt-1">
                    <span className="font-semibold">Resolution:</span> {c.suggestedResolution}
                  </p>
                )}
                {c.backupCandidates && c.backupCandidates.length > 0 && c.brandId && c.process && onAssignBackup && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {c.backupCandidates.map((cand) => (
                      <button
                        key={cand.employeeId}
                        onClick={() => onAssignBackup(cand.employeeId, c.brandId!, c.process!, c.date)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-medium text-slate-800 hover:bg-slate-900 hover:text-white transition-colors shadow-xs"
                        title={`Score: ${cand.score} — ${cand.reason}`}
                      >
                        <span>Assign {cand.name}</span>
                        <span className="text-[10px] opacity-75">({cand.reason})</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
