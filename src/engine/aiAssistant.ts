import type { AppState, RosterConflict } from '../types/roster';
import { DAY_NAMES, entryKey, getDaysInMonth } from './scheduler';

export interface AIResponse {
  answer: string;
  highlights?: string[];
  relatedConflicts?: RosterConflict[];
}

export function answerRosterQuestion(question: string, state: AppState): AIResponse {
  const q = question.toLowerCase().trim();
  const roster = state.roster;

  if (!roster) {
    return {
      answer: 'No roster has been generated yet. Click "Generate Roster" first so I can analyze schedules and conflicts.',
    };
  }

  const criticals = roster.conflicts.filter((c) => c.severity === 'CRITICAL');
  const warnings = roster.conflicts.filter((c) => c.severity === 'WARNING');

  // 1. Pod with highest conflicts
  if (q.includes('pod') && (q.includes('most') || q.includes('highest') || q.includes('conflict'))) {
    const podCounts: Record<string, number> = {};
    for (const p of state.pods) podCounts[p.id] = 0;

    for (const c of criticals) {
      const brand = state.brands.find((b) => b.id === c.brandId);
      if (brand) podCounts[brand.podId] = (podCounts[brand.podId] ?? 0) + 1;
    }

    const sorted = state.pods
      .map((p) => ({ name: p.name, count: podCounts[p.id] ?? 0 }))
      .sort((a, b) => b.count - a.count);

    const top = sorted[0];
    return {
      answer:
        top && top.count > 0
          ? `${top.name} has the highest number of critical coverage gaps (${top.count}).`
          : 'All pods currently have 0 critical coverage gaps.',
      highlights: sorted.map((s) => `${s.name}: ${s.count} critical gap(s)`),
    };
  }

  // 2. Replace / backup for a specific employee
  const matchedEmp = state.employees.find((e) => q.includes(e.name.toLowerCase()));
  if (matchedEmp && (q.includes('replace') || q.includes('backup') || q.includes('cover') || q.includes('leave'))) {
    const empBrands = state.assignments
      .filter((a) => a.employeeId === matchedEmp.id)
      .map((a) => {
        const b = state.brands.find((br) => br.id === a.brandId);
        return `${b?.name ?? a.brandId} (${a.processes.join(', ')})`;
      });

    const empPod = state.pods.find((p) => p.id === matchedEmp.podId);
    const samePodBackups = state.employees
      .filter(
        (e) =>
          e.id !== matchedEmp.id &&
          e.podId === matchedEmp.podId &&
          e.skills.some((s) => matchedEmp.skills.includes(s))
      )
      .slice(0, 4)
      .map((e) => `${e.name} (${e.role} • Skills: ${e.skills.join(', ')})`);

    return {
      answer: `${matchedEmp.name} (${matchedEmp.role}, ${empPod?.name ?? ''}) is assigned to: ${
        empBrands.length > 0 ? empBrands.join('; ') : 'No direct brand assignments'
      }.`,
      highlights:
        samePodBackups.length > 0
          ? ['Recommended same-pod backups:', ...samePodBackups]
          : ['No same-pod backups with matching skills found; consider cross-pod Float Specialists.'],
    };
  }

  // 3. Brand-specific question
  const matchedBrand = state.brands.find((b) => q.includes(b.name.toLowerCase()));
  if (matchedBrand) {
    const brandConflicts = roster.conflicts.filter((c) => c.brandId === matchedBrand.id);
    const assigned = state.assignments
      .filter((a) => a.brandId === matchedBrand.id)
      .map((a) => {
        const emp = state.employees.find((e) => e.id === a.employeeId);
        return `${emp?.name ?? a.employeeId} (${a.processes.join(', ')})`;
      });

    return {
      answer:
        brandConflicts.length > 0
          ? `${matchedBrand.name} has ${brandConflicts.length} conflict(s) in ${roster.month}. Assigned staff: ${assigned.join('; ')}.`
          : `${matchedBrand.name} has 0 conflicts in ${roster.month} and is 100% covered by: ${assigned.join('; ')}.`,
      relatedConflicts: brandConflicts.slice(0, 5),
    };
  }

  // 4. Explain coverage gaps / shortages / resolutions
  if (q.includes('gap') || q.includes('shortage') || q.includes('conflict') || q.includes('explain') || q.includes('suggest')) {
    if (criticals.length === 0) {
      return {
        answer: `There are 0 critical coverage gaps in ${roster.month}! There are ${warnings.length} soft-preference override(s) where mandatory client coverage took priority over an employee's preferred weekly off.`,
      };
    }

    return {
      answer: `Found ${criticals.length} critical coverage gap(s) and ${warnings.length} preference override(s) for ${roster.month}.`,
      highlights: criticals.slice(0, 5).map((c) => `${c.date}: ${c.message} → ${c.suggestedResolution ?? ''}`),
      relatedConflicts: criticals.slice(0, 5),
    };
  }

  // 5. Default: Roster summary
  const days = getDaysInMonth(roster.month);
  let workDays = 0;
  let leaveDays = 0;
  for (const emp of state.employees) {
    for (const d of days) {
      const st = roster.entries[entryKey(emp.id, d)]?.status;
      if (st === 'WORK') workDays++;
      if (st === 'PLANNED_LEAVE' || st === 'UNPLANNED_LEAVE' || st === 'COMP_OFF') leaveDays++;
    }
  }

  return {
    answer: `Roster Summary for ${roster.month} (${roster.status}): ${state.employees.length} employees across ${state.brands.length} brands. Total scheduled work-days: ${workDays}, leave/comp-off days: ${leaveDays}. Critical gaps: ${criticals.length}, Preference overrides: ${warnings.length}.`,
    highlights: [
      `Preferred weekly-off days respected except ${warnings.length} mandatory coverage override(s) (e.g., ${DAY_NAMES[0]} 365-day brands).`,
      'Try asking: "Which pod has the most conflicts?", "Explain coverage gaps", or "Who can replace Priya Nair?"',
    ],
  };
}
