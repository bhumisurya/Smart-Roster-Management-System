import React, { useState } from 'react';
import type {
  Assignment,
  Brand,
  Employee,
  OperatingRule,
  Pod,
} from '../types/roster';
import { DAY_NAMES } from '../engine/scheduler';
import { Plus, Trash2, Users, Briefcase, Link2 } from 'lucide-react';

interface TeamAndBrandsPanelProps {
  pods: Pod[];
  employees: Employee[];
  brands: Brand[];
  assignments: Assignment[];
  processesCatalog: string[];
  onAddEmployee: (emp: Employee) => void;
  onRemoveEmployee: (id: string) => void;
  onAddBrand: (brand: Brand) => void;
  onUpdateBrandRule: (brandId: string, process: string, rule: OperatingRule, minStaff: number) => void;
  onAddAssignment: (asg: Assignment) => void;
  onRemoveAssignment: (id: string) => void;
}

export const TeamAndBrandsPanel: React.FC<TeamAndBrandsPanelProps> = ({
  pods,
  employees,
  brands,
  assignments,
  processesCatalog,
  onAddEmployee,
  onRemoveEmployee,
  onAddBrand,
  onUpdateBrandRule,
  onAddAssignment,
  onRemoveAssignment,
}) => {
  const [subTab, setSubTab] = useState<'EMPLOYEES' | 'BRANDS' | 'ASSIGNMENTS'>('BRANDS');

  // New Employee form
  const [empName, setEmpName] = useState('');
  const [empRole, setEmpRole] = useState('Brand Specialist');
  const [empPod, setEmpPod] = useState(pods[0]?.id ?? '');
  const [empPrefOff, setEmpPrefOff] = useState(0);

  // New Brand form
  const [brandName, setBrandName] = useState('');
  const [brandPod, setBrandPod] = useState(pods[0]?.id ?? '');
  const [brandRule, setBrandRule] = useState<OperatingRule>('NO_SUNDAYS_NO_HOLIDAYS');

  // New Assignment form
  const [asgEmp, setAsgEmp] = useState(employees[0]?.id ?? '');
  const [asgBrand, setAsgBrand] = useState(brands[0]?.id ?? '');
  const [asgProcs, setAsgProcs] = useState<string[]>(['CS']);

  const handleCreateEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim()) return;
    onAddEmployee({
      id: `emp-${Date.now()}`,
      name: empName.trim(),
      role: empRole,
      podId: empPod,
      preferredWeeklyOff: empPrefOff,
      skills: ['CS', 'ACC', 'NDR'],
      email: `${empName.trim().toLowerCase().replace(/\s+/g, '.')}@ops.io`,
    });
    setEmpName('');
  };

  const handleCreateBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    onAddBrand({
      id: `brand-${Date.now()}`,
      name: brandName.trim(),
      podId: brandPod,
      processes: [
        { process: 'CS', operatingRule: brandRule, minStaff: 1 },
        { process: 'ACC', operatingRule: 'NO_SUNDAYS_NO_HOLIDAYS', minStaff: 1 },
      ],
    });
    setBrandName('');
  };

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!asgEmp || !asgBrand || asgProcs.length === 0) return;
    onAddAssignment({
      id: `asg-${Date.now()}`,
      employeeId: asgEmp,
      brandId: asgBrand,
      processes: asgProcs,
      isPrimary: true,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
        <button
          onClick={() => setSubTab('BRANDS')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
            subTab === 'BRANDS' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          <Briefcase className="w-4 h-4" /> Brands & Rules ({brands.length})
        </button>
        <button
          onClick={() => setSubTab('EMPLOYEES')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
            subTab === 'EMPLOYEES' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          <Users className="w-4 h-4" /> Employees ({employees.length})
        </button>
        <button
          onClick={() => setSubTab('ASSIGNMENTS')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
            subTab === 'ASSIGNMENTS' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
          }`}
        >
          <Link2 className="w-4 h-4" /> Assignments ({assignments.length})
        </button>
      </div>

      {subTab === 'BRANDS' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateBrand} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">New Brand Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="e.g. NovaHome"
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Pod</label>
              <select
                value={brandPod}
                onChange={(e) => setBrandPod(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {pods.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">CS Operating Rule</label>
              <select
                value={brandRule}
                onChange={(e) => setBrandRule(e.target.value as OperatingRule)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                <option value="365_DAYS">365 Days (All days)</option>
                <option value="DAILY_NO_HOLIDAYS">Daily (Except Holidays)</option>
                <option value="NO_SUNDAYS_NO_HOLIDAYS">Mon–Sat (No Sun/Holidays)</option>
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" /> Add Brand
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {brands.map((brand) => {
              const pod = pods.find((p) => p.id === brand.podId);
              const assignedCount = new Set(
                assignments.filter((a) => a.brandId === brand.id).map((a) => a.employeeId)
              ).size;

              return (
                <div key={brand.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-semibold text-slate-900 text-sm">{brand.name}</h4>
                      <p className="text-xs text-slate-500">
                        {pod?.name} • {assignedCount} {assignedCount === 1 ? 'dedicated employee' : 'employees'}
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                      assignedCount <= 1 ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'
                    }`}>
                      {assignedCount <= 1 ? 'Single-Resource' : 'Multi-Resource'}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {brand.processes.map((proc) => (
                      <div key={proc.process} className="flex items-center justify-between gap-2 text-xs bg-slate-50 p-2 rounded-lg">
                        <span className="font-semibold text-slate-700 w-20">{proc.process}</span>
                        <select
                          value={proc.operatingRule}
                          onChange={(e) =>
                            onUpdateBrandRule(brand.id, proc.process, e.target.value as OperatingRule, proc.minStaff)
                          }
                          className="px-2 py-1 border border-slate-300 rounded bg-white text-xs flex-1"
                        >
                          <option value="365_DAYS">365 Days</option>
                          <option value="DAILY_NO_HOLIDAYS">Daily (No Holidays)</option>
                          <option value="NO_SUNDAYS_NO_HOLIDAYS">No Sun & No Holidays</option>
                        </select>
                        <div className="flex items-center gap-1">
                          <span className="text-slate-500">Min:</span>
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={proc.minStaff}
                            onChange={(e) =>
                              onUpdateBrandRule(brand.id, proc.process, proc.operatingRule, Number(e.target.value) || 1)
                            }
                            className="w-12 px-1.5 py-1 border border-slate-300 rounded bg-white text-xs text-center"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'EMPLOYEES' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateEmployee} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Full Name</label>
              <input
                type="text"
                value={empName}
                onChange={(e) => setEmpName(e.target.value)}
                placeholder="e.g. Ritu Sharma"
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Role</label>
              <input
                type="text"
                value={empRole}
                onChange={(e) => setEmpRole(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Pod</label>
              <select
                value={empPod}
                onChange={(e) => setEmpPod(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {pods.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Preferred Off</label>
              <select
                value={empPrefOff}
                onChange={(e) => setEmpPrefOff(Number(e.target.value))}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {DAY_NAMES.map((d, idx) => (
                  <option key={d} value={idx}>{d}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" /> Add Employee
            </button>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-2.5">Name</th>
                  <th className="px-4 py-2.5">Role</th>
                  <th className="px-4 py-2.5">Pod</th>
                  <th className="px-4 py-2.5">Preferred Off</th>
                  <th className="px-4 py-2.5">Skills</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-medium text-slate-900">{emp.name}</td>
                    <td className="px-4 py-2.5 text-slate-600">{emp.role}</td>
                    <td className="px-4 py-2.5 text-slate-600">{pods.find((p) => p.id === emp.podId)?.name}</td>
                    <td className="px-4 py-2.5 text-slate-600">{DAY_NAMES[emp.preferredWeeklyOff]}</td>
                    <td className="px-4 py-2.5 text-slate-600">{emp.skills.join(', ')}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => onRemoveEmployee(emp.id)}
                        className="text-rose-600 hover:text-rose-800 p-1"
                        title="Remove employee"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === 'ASSIGNMENTS' && (
        <div className="space-y-4">
          <form onSubmit={handleCreateAssignment} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Employee</label>
              <select
                value={asgEmp}
                onChange={(e) => setAsgEmp(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Brand</label>
              <select
                value={asgBrand}
                onChange={(e) => setAsgBrand(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-lg text-sm bg-white"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Processes</label>
              <div className="flex gap-2">
                {processesCatalog.map((proc) => (
                  <label key={proc} className="inline-flex items-center gap-1 text-xs bg-slate-100 px-2 py-1 rounded">
                    <input
                      type="checkbox"
                      checked={asgProcs.includes(proc)}
                      onChange={(e) => {
                        if (e.target.checked) setAsgProcs([...asgProcs, proc]);
                        else setAsgProcs(asgProcs.filter((p) => p !== proc));
                      }}
                    />
                    {proc}
                  </label>
                ))}
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-slate-900 text-white rounded-lg text-sm font-medium hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" /> Assign
            </button>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <tr>
                  <th className="px-4 py-2.5">Employee</th>
                  <th className="px-4 py-2.5">Brand</th>
                  <th className="px-4 py-2.5">Processes</th>
                  <th className="px-4 py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {assignments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2.5 font-medium text-slate-900">
                      {employees.find((e) => e.id === a.employeeId)?.name ?? a.employeeId}
                    </td>
                    <td className="px-4 py-2.5 text-slate-700">
                      {brands.find((b) => b.id === a.brandId)?.name ?? a.brandId}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600">{a.processes.join(', ')}</td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        onClick={() => onRemoveAssignment(a.id)}
                        className="text-rose-600 hover:text-rose-800 p-1"
                        title="Remove assignment"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
