import { describe, expect, it } from 'vitest';
import {
  entryKey,
  generateMonthlyRoster,
  getDaysInMonth,
  isProcessOperatingOnDate,
  validateRoster,
} from './scheduler';
import {
  INITIAL_ASSIGNMENTS,
  INITIAL_BRANDS,
  INITIAL_EMPLOYEES,
  INITIAL_HOLIDAYS,
  INITIAL_LEAVES,
} from '../data/sampleData';

describe('Smart Roster Scheduling & Validation Engine', () => {
  it('generates a complete monthly roster for 34 employees', () => {
    const roster = generateMonthlyRoster(
      '2026-12',
      INITIAL_EMPLOYEES,
      INITIAL_BRANDS,
      INITIAL_ASSIGNMENTS,
      INITIAL_LEAVES,
      INITIAL_HOLIDAYS
    );

    expect(roster.status).toBe('DRAFT');
    expect(Object.keys(roster.entries).length).toBe(34 * 31);
  });

  it('handles different month lengths including leap-year February', () => {
    expect(getDaysInMonth('2024-02')).toHaveLength(29); // Leap year
    expect(getDaysInMonth('2026-02')).toHaveLength(28); // Non-leap year
    expect(getDaysInMonth('2026-11')).toHaveLength(30);
    expect(getDaysInMonth('2026-12')).toHaveLength(31);
  });

  it('distinguishes 365_DAYS, DAILY_NO_HOLIDAYS, and NO_SUNDAYS_NO_HOLIDAYS', () => {
    const sunday = '2026-12-20';
    const christmas = '2026-12-25';

    expect(isProcessOperatingOnDate('365_DAYS', sunday, INITIAL_HOLIDAYS)).toBe(true);
    expect(isProcessOperatingOnDate('365_DAYS', christmas, INITIAL_HOLIDAYS)).toBe(true);

    expect(isProcessOperatingOnDate('DAILY_NO_HOLIDAYS', sunday, INITIAL_HOLIDAYS)).toBe(true);
    expect(isProcessOperatingOnDate('DAILY_NO_HOLIDAYS', christmas, INITIAL_HOLIDAYS)).toBe(false);

    expect(isProcessOperatingOnDate('NO_SUNDAYS_NO_HOLIDAYS', sunday, INITIAL_HOLIDAYS)).toBe(false);
    expect(isProcessOperatingOnDate('NO_SUNDAYS_NO_HOLIDAYS', christmas, INITIAL_HOLIDAYS)).toBe(false);
  });

  it('never assigns WORK on approved PLANNED_LEAVE or COMP_OFF', () => {
    const roster = generateMonthlyRoster(
      '2026-12',
      INITIAL_EMPLOYEES,
      INITIAL_BRANDS,
      INITIAL_ASSIGNMENTS,
      INITIAL_LEAVES,
      INITIAL_HOLIDAYS
    );

    expect(roster.entries[entryKey('emp-2', '2026-12-18')]?.status).toBe('PLANNED_LEAVE');
    expect(roster.entries[entryKey('emp-19', '2026-12-24')]?.status).toBe('COMP_OFF');
  });

  it('Scenario A: detects COVERAGE_GAP on single-resource brand and recommends ranked backups', () => {
    const roster = generateMonthlyRoster(
      '2026-12',
      INITIAL_EMPLOYEES,
      INITIAL_BRANDS,
      INITIAL_ASSIGNMENTS,
      INITIAL_LEAVES,
      INITIAL_HOLIDAYS
    );

    const gap = roster.conflicts.find(
      (c) => c.brandId === 'brand-1' && c.date === '2026-12-18' && c.type === 'COVERAGE_GAP'
    );
    expect(gap).toBeDefined();
    expect(gap?.severity).toBe('CRITICAL');
    expect(gap?.backupCandidates && gap.backupCandidates.length).toBeGreaterThan(0);
  });

  it('Scenario C: detects INSUFFICIENT_STAFF when minStaff is 2 and 1 employee is on leave', () => {
    const roster = generateMonthlyRoster(
      '2026-12',
      INITIAL_EMPLOYEES,
      INITIAL_BRANDS,
      INITIAL_ASSIGNMENTS,
      INITIAL_LEAVES,
      INITIAL_HOLIDAYS
    );

    const understaffed = roster.conflicts.find(
      (c) =>
        c.brandId === 'brand-14' &&
        c.process === 'CS' &&
        c.date === '2026-12-21' &&
        c.type === 'INSUFFICIENT_STAFF'
    );
    expect(understaffed).toBeDefined();
    expect(understaffed?.requiredStaff).toBe(2);
    expect(understaffed?.actualStaff).toBe(1);
  });

  it('prioritizes mandatory coverage over preferred weekly off and logs WARNING', () => {
    const roster = generateMonthlyRoster(
      '2026-12',
      INITIAL_EMPLOYEES,
      INITIAL_BRANDS,
      INITIAL_ASSIGNMENTS,
      INITIAL_LEAVES,
      INITIAL_HOLIDAYS
    );

    // emp-10 has preferredWeeklyOff: 0 (Sunday) but manages brand-4 CS (365_DAYS)
    const sundayEntry = roster.entries[entryKey('emp-10', '2026-12-20')];
    expect(sundayEntry?.status).toBe('WORK');

    const prefWarning = roster.conflicts.find(
      (c) => c.employeeId === 'emp-10' && c.date === '2026-12-20' && c.type === 'PREFERENCE_OVERRIDDEN'
    );
    expect(prefWarning).toBeDefined();
    expect(prefWarning?.severity).toBe('WARNING');
  });

  it('re-validates in-place when a manual edit introduces a coverage gap', () => {
    const roster = generateMonthlyRoster(
      '2026-12',
      INITIAL_EMPLOYEES,
      INITIAL_BRANDS,
      INITIAL_ASSIGNMENTS,
      INITIAL_LEAVES,
      INITIAL_HOLIDAYS
    );

    const updatedEntries = {
      ...roster.entries,
      [entryKey('emp-3', '2026-12-16')]: {
        ...roster.entries[entryKey('emp-3', '2026-12-16')],
        status: 'UNPLANNED_LEAVE' as const,
        isManualOverride: true,
      },
    };

    const conflicts = validateRoster(
      '2026-12',
      updatedEntries,
      INITIAL_EMPLOYEES,
      INITIAL_BRANDS,
      INITIAL_ASSIGNMENTS,
      INITIAL_HOLIDAYS
    );

    const newGap = conflicts.find(
      (c) => c.brandId === 'brand-2' && c.date === '2026-12-16' && c.type === 'COVERAGE_GAP'
    );
    expect(newGap).toBeDefined();
  });
});
