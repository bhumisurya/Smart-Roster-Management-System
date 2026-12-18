import type {
  AppState,
  Assignment,
  Brand,
  Employee,
  LeaveRequest,
  Pod,
  PublicHoliday,
} from '../types/roster';

export const DEFAULT_PROCESSES = ['CS', 'ACC', 'Retention', 'NDR'];

export const INITIAL_PODS: Pod[] = [
  { id: 'pod-1', name: 'Pod Alpha', leadId: 'emp-1', description: 'Apparel & Lifestyle D2C' },
  { id: 'pod-2', name: 'Pod Beta', leadId: 'emp-9', description: 'Beauty & Wellness D2C' },
  { id: 'pod-3', name: 'Pod Gamma', leadId: 'emp-18', description: 'Electronics & Gear D2C' },
  { id: 'pod-4', name: 'Pod Delta', leadId: 'emp-27', description: 'Food, Beverage & Nutrition' },
];

export const INITIAL_EMPLOYEES: Employee[] = [
  // Pod Alpha (8 employees)
  { id: 'emp-1', name: 'Aarav Sharma', role: 'Pod Lead', podId: 'pod-1', isPodLead: true, preferredWeeklyOff: 0, skills: ['CS', 'ACC', 'Retention', 'NDR'], email: 'aarav.sharma@ops.io' },
  { id: 'emp-2', name: 'Priya Nair', role: 'Brand Specialist', podId: 'pod-1', preferredWeeklyOff: 0, skills: ['CS', 'ACC', 'NDR'], email: 'priya.nair@ops.io' },
  { id: 'emp-3', name: 'Rohan Verma', role: 'Brand Specialist', podId: 'pod-1', preferredWeeklyOff: 1, skills: ['CS', 'ACC', 'Retention'], email: 'rohan.verma@ops.io' },
  { id: 'emp-4', name: 'Sneha Kulkarni', role: 'Brand Specialist', podId: 'pod-1', preferredWeeklyOff: 2, skills: ['CS', 'NDR'], email: 'sneha.k@ops.io' },
  { id: 'emp-5', name: 'Vikram Singh', role: 'CS Executive', podId: 'pod-1', preferredWeeklyOff: 3, skills: ['CS', 'ACC'], email: 'vikram.s@ops.io' },
  { id: 'emp-6', name: 'Ananya Iyer', role: 'ACC Specialist', podId: 'pod-1', preferredWeeklyOff: 4, skills: ['ACC', 'Retention'], email: 'ananya.i@ops.io' },
  { id: 'emp-7', name: 'Kabir Mehta', role: 'NDR Specialist', podId: 'pod-1', preferredWeeklyOff: 0, skills: ['NDR', 'CS'], email: 'kabir.m@ops.io' },
  { id: 'emp-8', name: 'Meera Joshi', role: 'Brand Specialist', podId: 'pod-1', preferredWeeklyOff: 6, skills: ['CS', 'ACC', 'NDR'], email: 'meera.j@ops.io' },

  // Pod Beta (9 employees)
  { id: 'emp-9', name: 'Divya Menon', role: 'Pod Lead', podId: 'pod-2', isPodLead: true, preferredWeeklyOff: 0, skills: ['CS', 'ACC', 'Retention', 'NDR'], email: 'divya.m@ops.io' },
  { id: 'emp-10', name: 'Arjun Kapoor', role: 'Brand Specialist', podId: 'pod-2', preferredWeeklyOff: 0, skills: ['CS', 'ACC', 'NDR'], email: 'arjun.k@ops.io' },
  { id: 'emp-11', name: 'Neha Gupta', role: 'Brand Specialist', podId: 'pod-2', preferredWeeklyOff: 1, skills: ['CS', 'Retention'], email: 'neha.g@ops.io' },
  { id: 'emp-12', name: 'Siddharth Rao', role: 'Brand Specialist', podId: 'pod-2', preferredWeeklyOff: 2, skills: ['CS', 'ACC', 'NDR'], email: 'siddharth.r@ops.io' },
  { id: 'emp-13', name: 'Kavya Reddy', role: 'CS Executive', podId: 'pod-2', preferredWeeklyOff: 3, skills: ['CS'], email: 'kavya.r@ops.io' },
  { id: 'emp-14', name: 'Aditya Deshmukh', role: 'CS Executive', podId: 'pod-2', preferredWeeklyOff: 5, skills: ['CS', 'NDR'], email: 'aditya.d@ops.io' },
  { id: 'emp-15', name: 'Riya Chatterjee', role: 'Retention Specialist', podId: 'pod-2', preferredWeeklyOff: 0, skills: ['Retention', 'ACC'], email: 'riya.c@ops.io' },
  { id: 'emp-16', name: 'Karan Malhotra', role: 'Brand Specialist', podId: 'pod-2', preferredWeeklyOff: 4, skills: ['CS', 'ACC'], email: 'karan.m@ops.io' },
  { id: 'emp-17', name: 'Pooja Bhatia', role: 'Brand Specialist', podId: 'pod-2', preferredWeeklyOff: 6, skills: ['CS', 'NDR'], email: 'pooja.b@ops.io' },

  // Pod Gamma (9 employees)
  { id: 'emp-18', name: 'Rahul Saxena', role: 'Pod Lead', podId: 'pod-3', isPodLead: true, preferredWeeklyOff: 0, skills: ['CS', 'ACC', 'Retention', 'NDR'], email: 'rahul.s@ops.io' },
  { id: 'emp-19', name: 'Tanvi Patil', role: 'Brand Specialist', podId: 'pod-3', preferredWeeklyOff: 0, skills: ['CS', 'ACC', 'NDR'], email: 'tanvi.p@ops.io' },
  { id: 'emp-20', name: 'Nikhil Bansal', role: 'Brand Specialist', podId: 'pod-3', preferredWeeklyOff: 1, skills: ['CS', 'NDR'], email: 'nikhil.b@ops.io' },
  { id: 'emp-21', name: 'Ishita Roy', role: 'Brand Specialist', podId: 'pod-3', preferredWeeklyOff: 2, skills: ['CS', 'ACC', 'Retention'], email: 'ishita.r@ops.io' },
  { id: 'emp-22', name: 'Varun Tiwari', role: 'Brand Specialist', podId: 'pod-3', preferredWeeklyOff: 3, skills: ['CS', 'ACC'], email: 'varun.t@ops.io' },
  { id: 'emp-23', name: 'Shreya Agarwal', role: 'Brand Specialist', podId: 'pod-3', preferredWeeklyOff: 4, skills: ['CS', 'NDR'], email: 'shreya.a@ops.io' },
  { id: 'emp-24', name: 'Manish Pandey', role: 'CS Executive', podId: 'pod-3', preferredWeeklyOff: 5, skills: ['CS'], email: 'manish.p@ops.io' },
  { id: 'emp-25', name: 'Aishwarya Pillai', role: 'NDR Specialist', podId: 'pod-3', preferredWeeklyOff: 0, skills: ['NDR', 'ACC'], email: 'aishwarya.p@ops.io' },
  { id: 'emp-26', name: 'Gaurav Jain', role: 'Float Specialist', podId: 'pod-3', preferredWeeklyOff: 6, skills: ['CS', 'ACC', 'NDR', 'Retention'], email: 'gaurav.j@ops.io' },

  // Pod Delta (8 employees) - Total = 34 employees
  { id: 'emp-27', name: 'Swati Mishra', role: 'Pod Lead', podId: 'pod-4', isPodLead: true, preferredWeeklyOff: 0, skills: ['CS', 'ACC', 'Retention', 'NDR'], email: 'swati.m@ops.io' },
  { id: 'emp-28', name: 'Deepak Choudhary', role: 'Brand Specialist', podId: 'pod-4', preferredWeeklyOff: 0, skills: ['CS', 'ACC', 'NDR'], email: 'deepak.c@ops.io' },
  { id: 'emp-29', name: 'Nandini Rao', role: 'Brand Specialist', podId: 'pod-4', preferredWeeklyOff: 1, skills: ['CS', 'Retention'], email: 'nandini.r@ops.io' },
  { id: 'emp-30', name: 'Harsh Vardhan', role: 'CS Executive', podId: 'pod-4', preferredWeeklyOff: 2, skills: ['CS', 'ACC'], email: 'harsh.v@ops.io' },
  { id: 'emp-31', name: 'Simran Kaur', role: 'NDR Specialist', podId: 'pod-4', preferredWeeklyOff: 3, skills: ['NDR', 'CS'], email: 'simran.k@ops.io' },
  { id: 'emp-32', name: 'Pranav Gokhale', role: 'Float Specialist', podId: 'pod-4', preferredWeeklyOff: 4, skills: ['CS', 'ACC', 'NDR'], email: 'pranav.g@ops.io' },
  { id: 'emp-33', name: 'Kriti Sen', role: 'Brand Specialist', podId: 'pod-4', preferredWeeklyOff: 5, skills: ['CS', 'ACC'], email: 'kriti.s@ops.io' },
  { id: 'emp-34', name: 'Yashwant Hegde', role: 'Float Specialist', podId: 'pod-4', preferredWeeklyOff: 6, skills: ['CS', 'ACC', 'Retention', 'NDR'], email: 'yashwant.h@ops.io' },
];

// 15 Brands: 12 single-resource (80%) + 3 multi-resource (20%)
export const INITIAL_BRANDS: Brand[] = [
  // Single-resource brands (12)
  {
    id: 'brand-1',
    name: 'Loom & Thread',
    podId: 'pod-1',
    processes: [
      { process: 'CS', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
      { process: 'ACC', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-2',
    name: 'UrbanStride',
    podId: 'pod-1',
    processes: [
      { process: 'CS', operatingRule: 'DAILY_NO_HOLIDAYS', minStaff: 1 },
      { process: 'NDR', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-3',
    name: 'Kora Essentials',
    podId: 'pod-1',
    processes: [
      { process: 'CS', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
      { process: 'Retention', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-4',
    name: 'Aura Botanics',
    podId: 'pod-2',
    processes: [
      { process: 'CS', operatingRule: '365_DAYS', minStaff: 1 },
      { process: 'ACC', operatingRule: 'DAILY_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-5',
    name: 'GlowCraft',
    podId: 'pod-2',
    processes: [
      { process: 'CS', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
      { process: 'Retention', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-6',
    name: 'PureMist',
    podId: 'pod-2',
    processes: [
      { process: 'CS', operatingRule: 'DAILY_NO_HOLIDAYS', minStaff: 1 },
      { process: 'NDR', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-7',
    name: 'VoltGear',
    podId: 'pod-3',
    processes: [
      { process: 'CS', operatingRule: '365_DAYS', minStaff: 1 },
      { process: 'NDR', operatingRule: 'DAILY_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-8',
    name: 'SoundPulse',
    podId: 'pod-3',
    processes: [
      { process: 'CS', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
      { process: 'ACC', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-9',
    name: 'PixelCase',
    podId: 'pod-3',
    processes: [
      { process: 'CS', operatingRule: 'DAILY_NO_HOLIDAYS', minStaff: 1 },
      { process: 'Retention', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-10',
    name: 'Brew & Bean',
    podId: 'pod-4',
    processes: [
      { process: 'CS', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
      { process: 'ACC', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-11',
    name: 'TerraSnacks',
    podId: 'pod-4',
    processes: [
      { process: 'CS', operatingRule: 'DAILY_NO_HOLIDAYS', minStaff: 1 },
      { process: 'Retention', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-12',
    name: 'CrispBite',
    podId: 'pod-4',
    processes: [
      { process: 'CS', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
      { process: 'ACC', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },

  // Multi-resource brands (3 = 20%)
  {
    id: 'brand-13',
    name: 'Veloce Footwear',
    podId: 'pod-1',
    processes: [
      { process: 'CS', operatingRule: '365_DAYS', minStaff: 1 },
      { process: 'ACC', operatingRule: 'DAILY_NO_HOLIDAYS', minStaff: 1 },
      { process: 'NDR', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-14',
    name: 'Aether Skincare',
    podId: 'pod-2',
    processes: [
      { process: 'CS', operatingRule: '365_DAYS', minStaff: 2 },
      { process: 'ACC', operatingRule: 'DAILY_NO_HOLIDAYS', minStaff: 1 },
      { process: 'Retention', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
  {
    id: 'brand-15',
    name: 'Kinetix Nutrition',
    podId: 'pod-4',
    processes: [
      { process: 'CS', operatingRule: '365_DAYS', minStaff: 1 },
      { process: 'NDR', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
    ],
  },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  // Single-resource brands (1 dedicated employee per brand)
  { id: 'asg-1', employeeId: 'emp-2', brandId: 'brand-1', processes: ['CS', 'ACC'], isPrimary: true },
  { id: 'asg-2', employeeId: 'emp-3', brandId: 'brand-2', processes: ['CS', 'NDR'], isPrimary: true },
  { id: 'asg-3', employeeId: 'emp-4', brandId: 'brand-3', processes: ['CS', 'Retention'], isPrimary: true },

  { id: 'asg-4', employeeId: 'emp-10', brandId: 'brand-4', processes: ['CS', 'ACC'], isPrimary: true },
  { id: 'asg-5', employeeId: 'emp-11', brandId: 'brand-5', processes: ['CS', 'Retention'], isPrimary: true },
  { id: 'asg-6', employeeId: 'emp-12', brandId: 'brand-6', processes: ['CS', 'NDR'], isPrimary: true },

  { id: 'asg-7', employeeId: 'emp-19', brandId: 'brand-7', processes: ['CS', 'NDR'], isPrimary: true },
  { id: 'asg-8', employeeId: 'emp-20', brandId: 'brand-8', processes: ['CS', 'ACC'], isPrimary: true },
  { id: 'asg-9', employeeId: 'emp-21', brandId: 'brand-9', processes: ['CS', 'Retention'], isPrimary: true },

  { id: 'asg-10', employeeId: 'emp-28', brandId: 'brand-10', processes: ['CS', 'ACC'], isPrimary: true },
  { id: 'asg-11', employeeId: 'emp-29', brandId: 'brand-11', processes: ['CS', 'Retention'], isPrimary: true },
  { id: 'asg-12', employeeId: 'emp-33', brandId: 'brand-12', processes: ['CS', 'ACC'], isPrimary: true },

  // Multi-resource Brand 13: Veloce Footwear (3 employees, distinct + overlapping processes)
  { id: 'asg-13', employeeId: 'emp-5', brandId: 'brand-13', processes: ['CS'], isPrimary: true },
  { id: 'asg-14', employeeId: 'emp-6', brandId: 'brand-13', processes: ['ACC'], isPrimary: true },
  { id: 'asg-15', employeeId: 'emp-7', brandId: 'brand-13', processes: ['NDR', 'CS'], isPrimary: false },

  // Multi-resource Brand 14: Aether Skincare (3 employees, 2 sharing CS + 1 on ACC/Retention)
  { id: 'asg-16', employeeId: 'emp-13', brandId: 'brand-14', processes: ['CS'], isPrimary: true },
  { id: 'asg-17', employeeId: 'emp-14', brandId: 'brand-14', processes: ['CS'], isPrimary: true },
  { id: 'asg-18', employeeId: 'emp-15', brandId: 'brand-14', processes: ['ACC', 'Retention'], isPrimary: true },

  // Multi-resource Brand 15: Kinetix Nutrition (2 employees, also emp-30 handles multi-brand)
  { id: 'asg-19', employeeId: 'emp-30', brandId: 'brand-15', processes: ['CS'], isPrimary: true },
  { id: 'asg-20', employeeId: 'emp-31', brandId: 'brand-15', processes: ['NDR'], isPrimary: true },
  // Cross-brand assignment: emp-30 also backs up Brew & Bean ACC
  { id: 'asg-21', employeeId: 'emp-30', brandId: 'brand-10', processes: ['ACC'], isPrimary: false },
];

export const INITIAL_HOLIDAYS: PublicHoliday[] = [
  { date: '2026-12-25', name: 'Christmas Day' },
  { date: '2026-12-31', name: 'New Year Eve' },
  { date: '2026-11-08', name: 'Diwali' },
  { date: '2027-01-01', name: 'New Year Day' },
  { date: '2027-01-26', name: 'Republic Day' },
];

export const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: 'lv-1',
    employeeId: 'emp-2',
    date: '2026-12-18',
    type: 'PLANNED_LEAVE',
    status: 'APPROVED',
    reason: 'Family wedding',
  },
  {
    id: 'lv-2',
    employeeId: 'emp-13',
    date: '2026-12-21',
    type: 'PLANNED_LEAVE',
    status: 'APPROVED',
    reason: 'Personal travel',
  },
  {
    id: 'lv-3',
    employeeId: 'emp-19',
    date: '2026-12-24',
    type: 'COMP_OFF',
    status: 'APPROVED',
    reason: 'Comp-off for weekend coverage',
  },
  {
    id: 'lv-4',
    employeeId: 'emp-30',
    date: '2026-12-22',
    type: 'PLANNED_LEAVE',
    status: 'APPROVED',
    reason: 'Medical appointment',
  },
];

export const INITIAL_STATE: AppState = {
  pods: INITIAL_PODS,
  employees: INITIAL_EMPLOYEES,
  brands: INITIAL_BRANDS,
  assignments: INITIAL_ASSIGNMENTS,
  leaves: INITIAL_LEAVES,
  holidays: INITIAL_HOLIDAYS,
  processesCatalog: DEFAULT_PROCESSES,
  selectedMonth: '2026-12',
  roster: null,
};
