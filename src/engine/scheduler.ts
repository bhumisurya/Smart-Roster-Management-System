import type {
  Assignment,
  BackupCandidate,
  Brand,
  DayStatus,
  Employee,
  LeaveRequest,
  MonthlyRoster,
  OperatingRule,
  PublicHoliday,
  RosterConflict,
  RosterEntry,
} from '../types/roster';

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function getDaysInMonth(monthStr: string): string[] {
  const [yearStr, mStr] = monthStr.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(mStr, 10);
  const daysCount = new Date(year, month, 0).getDate();
  const days: string[] = [];
  for (let d = 1; d <= daysCount; d++) {
    days.push(`${yearStr}-${mStr.padStart(2, '0')}-${String(d).padStart(2, '0')}`);
  }
  return days;
}

export function getDayOfWeek(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d).getDay();
}

export function isProcessOperatingOnDate(
  rule: OperatingRule,
  dateStr: string,
  holidays: PublicHoliday[]
): boolean {
  const isHoliday = holidays.some((h) => h.date === dateStr);
  const dayOfWeek = getDayOfWeek(dateStr);

  if (rule === '365_DAYS') return true;
  if (rule === 'DAILY_NO_HOLIDAYS') return !isHoliday;
  if (rule === 'NO_SUNDAYS_NO_HOLIDAYS') return dayOfWeek !== 0 && !isHoliday;
  return true;
}

export function entryKey(employeeId: string, date: string): string {
  return `${employeeId}_${date}`;
}

function getEmployeeAssignments(employeeId: string, assignments: Assignment[]): Assignment[] {
  return assignments.filter((a) => a.employeeId === employeeId);
}

function findBackupCandidates(
  brand: Brand,
  process: string,
  dateStr: string,
  entries: Record<string, RosterEntry>,
  employees: Employee[],
  assignments: Assignment[]
): BackupCandidate[] {
  const assignedIds = new Set(
    assignments.filter((a) => a.brandId === brand.id && a.processes.includes(process)).map((a) => a.employeeId)
  );
  const candidates: BackupCandidate[] = [];

  for (const emp of employees) {
    if (assignedIds.has(emp.id)) continue;
    if (!emp.skills.includes(process)) continue;
    const entry = entries[entryKey(emp.id, dateStr)];
    if (!entry || (entry.status !== 'WORK' && entry.status !== 'WEEKLY_OFF')) continue;

    const isSamePod = emp.podId === brand.podId;
    const isFloatOrLead = emp.role.includes('Float') || Boolean(emp.isPodLead);
    let score = 0;
    const reasons: string[] = [];

    if (isSamePod) {
      score += 50;
      reasons.push('Same pod');
    } else {
      score += 15;
      reasons.push('Cross-pod');
    }

    if (isFloatOrLead) {
      score += 25;
      reasons.push(emp.role);
    }

    if (entry.status === 'WORK') {
      score += 10;
      reasons.push('Already on shift');
    } else {
      score += 5;
      reasons.push('Available on weekly off');
    }

    candidates.push({
      employeeId: emp.id,
      name: emp.name,
      role: emp.role,
      podId: emp.podId,
      isSamePod,
      score,
      reason: reasons.join(' • '),
    });
  }

  return candidates.sort((a, b) => b.score - a.score).slice(0, 4);
}

export function validateRoster(
  month: string,
  entries: Record<string, RosterEntry>,
  employees: Employee[],
  brands: Brand[],
  assignments: Assignment[],
  holidays: PublicHoliday[]
): RosterConflict[] {
  const conflicts: RosterConflict[] = [];
  const days = getDaysInMonth(month);

  for (const dateStr of days) {
    for (const brand of brands) {
      for (const procRule of brand.processes) {
        const isOperating = isProcessOperatingOnDate(
          procRule.operatingRule,
          dateStr,
          holidays
        );
        if (!isOperating) continue;

        const assignedForProcess = assignments.filter(
          (a) => a.brandId === brand.id && a.processes.includes(procRule.process)
        );

        if (assignedForProcess.length === 0) {
          conflicts.push({
            id: `conf-no-asg-${brand.id}-${procRule.process}-${dateStr}`,
            date: dateStr,
            severity: 'CRITICAL',
            type: 'NO_ASSIGNED_EMPLOYEE',
            brandId: brand.id,
            process: procRule.process,
            message: `${brand.name} (${procRule.process}) requires coverage on ${dateStr}, but no employee is assigned.`,
            suggestedResolution: 'Assign an employee with matching skills in Team & Brands.',
          });
          continue;
        }

        const workingEmployees = assignedForProcess.filter((a) => {
          const entry = entries[entryKey(a.employeeId, dateStr)];
          return entry?.status === 'WORK';
        });

        if (workingEmployees.length < procRule.minStaff) {
          const backups = findBackupCandidates(
            brand,
            procRule.process,
            dateStr,
            entries,
            employees,
            assignments
          );
          const offNames = assignedForProcess
            .map((a) => {
              const emp = employees.find((e) => e.id === a.employeeId);
              const st = entries[entryKey(a.employeeId, dateStr)]?.status ?? 'OFF';
              return emp ? `${emp.name} (${st.replace(/_/g, ' ')})` : '';
            })
            .filter(Boolean)
            .join(', ');

          conflicts.push({
            id: `conf-gap-${brand.id}-${procRule.process}-${dateStr}`,
            date: dateStr,
            severity: 'CRITICAL',
            type: workingEmployees.length === 0 ? 'COVERAGE_GAP' : 'INSUFFICIENT_STAFF',
            brandId: brand.id,
            process: procRule.process,
            requiredStaff: procRule.minStaff,
            actualStaff: workingEmployees.length,
            message:
              workingEmployees.length === 0
                ? `${brand.name} (${procRule.process}) has 0/${procRule.minStaff} coverage on ${dateStr}. Assigned: ${offNames}.`
                : `${brand.name} (${procRule.process}) has ${workingEmployees.length}/${procRule.minStaff} staff on ${dateStr}.`,
            suggestedResolution:
              backups.length > 0
                ? `Top backup: ${backups[0].name} (${backups[0].reason})`
                : 'No qualified backup available; reassign a Float Specialist or Pod Lead.',
            backupCandidates: backups,
          });
        }
      }
    }

    // Check preference overrides & multi-brand leave impacts
    for (const emp of employees) {
      const entry = entries[entryKey(emp.id, dateStr)];
      if (!entry) continue;

      const dayOfWeek = getDayOfWeek(dateStr);
      if (entry.status === 'WORK' && dayOfWeek === emp.preferredWeeklyOff) {
        conflicts.push({
          id: `conf-pref-${emp.id}-${dateStr}`,
          date: dateStr,
          severity: 'WARNING',
          type: 'PREFERENCE_OVERRIDDEN',
          employeeId: emp.id,
          message: `${emp.name}'s preferred weekly off (${DAY_NAMES[emp.preferredWeeklyOff]}) on ${dateStr} was overridden for mandatory client coverage.`,
          suggestedResolution: 'Assign a backup resource if you want to grant this weekly off.',
        });
      }
    }
  }

  return conflicts;
}

export function generateMonthlyRoster(
  month: string,
  employees: Employee[],
  brands: Brand[],
  assignments: Assignment[],
  leaves: LeaveRequest[],
  holidays: PublicHoliday[]
): MonthlyRoster {
  const days = getDaysInMonth(month);
  const entries: Record<string, RosterEntry> = {};

  for (const dateStr of days) {
    const dayOfWeek = getDayOfWeek(dateStr);
    const isHoliday = holidays.some((h) => h.date === dateStr);

    for (const emp of employees) {
      const empAssignments = getEmployeeAssignments(emp.id, assignments);
      const brandIds = Array.from(new Set(empAssignments.map((a) => a.brandId)));
      const processes = Array.from(new Set(empAssignments.flatMap((a) => a.processes)));

      // 1. Check approved leave
      const leave = leaves.find(
        (l) => l.employeeId === emp.id && l.date === dateStr && l.status === 'APPROVED'
      );
      if (leave) {
        entries[entryKey(emp.id, dateStr)] = {
          employeeId: emp.id,
          date: dateStr,
          status: leave.type as DayStatus,
          brandIds,
          processes,
          note: leave.reason,
        };
        continue;
      }

      // 2. Determine if any assigned brand-process operates on this date
      let hasOperatingAssignment = false;
      let isMandatoryForCoverage = false;

      for (const asg of empAssignments) {
        const brand = brands.find((b) => b.id === asg.brandId);
        if (!brand) continue;

        for (const proc of asg.processes) {
          const rule = brand.processes.find((p) => p.process === proc);
          if (!rule) continue;

          if (isProcessOperatingOnDate(rule.operatingRule, dateStr, holidays)) {
            hasOperatingAssignment = true;

            // Check if this employee is mandatory to meet minStaff
            const peersForProc = assignments.filter(
              (a) => a.brandId === brand.id && a.processes.includes(proc)
            );
            const availablePeers = peersForProc.filter((p) => {
              const peerEmp = employees.find((e) => e.id === p.employeeId);
              if (!peerEmp) return false;
              const peerOnLeave = leaves.some(
                (l) => l.employeeId === p.employeeId && l.date === dateStr && l.status === 'APPROVED'
              );
              const peerPrefOff = getDayOfWeek(dateStr) === peerEmp.preferredWeeklyOff;
              return !peerOnLeave && !peerPrefOff;
            });

            if (availablePeers.length < rule.minStaff) {
              isMandatoryForCoverage = true;
            }
          }
        }
      }

      // 3. Public holiday check (if no operating assignment on holiday)
      if (isHoliday && !hasOperatingAssignment) {
        entries[entryKey(emp.id, dateStr)] = {
          employeeId: emp.id,
          date: dateStr,
          status: 'PUBLIC_HOLIDAY',
          brandIds,
          processes,
        };
        continue;
      }

      // 4. Weekly off check (respect preference unless mandatory coverage is needed)
      if (dayOfWeek === emp.preferredWeeklyOff && !isMandatoryForCoverage) {
        entries[entryKey(emp.id, dateStr)] = {
          employeeId: emp.id,
          date: dateStr,
          status: 'WEEKLY_OFF',
          brandIds,
          processes,
        };
        continue;
      }

      // 5. Default: WORK (or WEEKLY_OFF if Sunday and not operating)
      if (!hasOperatingAssignment && dayOfWeek === 0 && !emp.isPodLead && empAssignments.length > 0) {
        entries[entryKey(emp.id, dateStr)] = {
          employeeId: emp.id,
          date: dateStr,
          status: 'WEEKLY_OFF',
          brandIds,
          processes,
        };
        continue;
      }

      entries[entryKey(emp.id, dateStr)] = {
        employeeId: emp.id,
        date: dateStr,
        status: 'WORK',
        brandIds,
        processes,
      };
    }
  }

  const conflicts = validateRoster(month, entries, employees, brands, assignments, holidays);

  return {
    month,
    status: 'DRAFT',
    entries,
    conflicts,
    generatedAt: new Date().toISOString(),
  };
}

export function exportRosterToCSV(
  roster: MonthlyRoster,
  employees: Employee[],
  brands: Brand[],
  pods: { id: string; name: string }[]
): string {
  const days = getDaysInMonth(roster.month);
  const header = ['Employee', 'Role', 'Pod', 'Assigned Brands', ...days];
  const rows = employees.map((emp) => {
    const podName = pods.find((p) => p.id === emp.podId)?.name ?? '';
    const firstEntry = roster.entries[entryKey(emp.id, days[0])];
    const brandNames = (firstEntry?.brandIds ?? [])
      .map((bid) => brands.find((b) => b.id === bid)?.name ?? bid)
      .join('; ');

    const dayStatuses = days.map((d) => {
      const st = roster.entries[entryKey(emp.id, d)]?.status ?? '';
      return st;
    });

    return [emp.name, emp.role, podName, `"${brandNames}"`, ...dayStatuses].join(',');
  });

  return [header.join(','), ...rows].join('\n');
}
