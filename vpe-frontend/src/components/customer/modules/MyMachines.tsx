import React, { useState } from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { INDUSTRY_DASHBOARD_DATA } from '@/data/industryDashboardData';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { MachineItem } from '@/types/customer';
import {
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Search,
} from 'lucide-react';

export const MyMachines: React.FC = () => {
  const { customer, industry, setActiveTab } = useCustomerSession();
  const industryData = INDUSTRY_DASHBOARD_DATA[industry];
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMachine, setSelectedMachine] = useState<MachineItem>(
    industryData.machines[0]
  );

  const filteredMachines = industryData.machines.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.serialNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">Registered Equipment Roster</Badge>
            <span className="text-xs font-mono text-slate-500">{industry}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Plant Machinery & Operational Lifecycle
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Monitor real-time equipment telemetry, operating hours, and upcoming service overhauls for {customer.companyName}.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search machine or serial #..."
            className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Machinery List (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Plant Fleet ({filteredMachines.length} Units)
          </div>

          <div className="space-y-2">
            {filteredMachines.map((m) => {
              const isSelected = m.id === selectedMachine?.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMachine(m)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-amber-500 bg-amber-50/60 shadow-xs ring-1 ring-amber-400'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900 truncate pr-2">{m.name}</span>
                    {m.status === 'operational' ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 uppercase flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Nominal
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Check Due
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
                    <span>{m.category}</span>
                    <span className="font-mono text-[11px] text-slate-600">{m.serialNo}</span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between text-xs">
                    <span className="text-slate-500">Health Index:</span>
                    <span className="font-extrabold text-slate-900">{m.healthScore}%</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Machine Detailed Spec & Service History (7 cols) */}
        <div className="lg:col-span-7">
          {selectedMachine ? (
            <Card variant="default" className="p-6 space-y-6">
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-500">{selectedMachine.serialNo}</span>
                    <Badge variant={selectedMachine.status === 'operational' ? 'success' : 'amber'}>
                      {selectedMachine.status === 'operational' ? 'Operational' : 'Inspection Required'}
                    </Badge>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mt-1">{selectedMachine.name}</h3>
                  <p className="text-xs text-slate-500">{selectedMachine.category} • Model: {selectedMachine.model}</p>
                </div>

                <Button
                  variant="industrial"
                  size="sm"
                  onClick={() => setActiveTab('request-repair')}
                  leftIcon={<Wrench className="w-4 h-4" />}
                >
                  Request Service
                </Button>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Health Score</div>
                  <div className="text-xl font-extrabold text-slate-900">{selectedMachine.healthScore}%</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Operating Hours</div>
                  <div className="text-xl font-extrabold text-slate-900">{selectedMachine.operatingHours}h</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Last Service</div>
                  <div className="text-xs font-bold text-slate-900 mt-1">{selectedMachine.lastServiceDate}</div>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <div className="text-[10px] text-slate-400 font-bold uppercase">Next Due</div>
                  <div className="text-xs font-bold text-amber-700 mt-1">{selectedMachine.nextMaintenanceDue}</div>
                </div>
              </div>

              {/* Specifications */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Technical Engineering Specifications
                </h4>
                <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 text-xs text-slate-700">
                  {selectedMachine.specifications}
                </div>
              </div>

              {/* Service History Log */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
                  <span>Recent Maintenance & Service History</span>
                  <span className="text-[11px] text-slate-400 font-normal">Certified VPE Field Logs</span>
                </h4>

                <div className="space-y-2 text-xs">
                  <div className="p-3 rounded-lg border border-slate-200 bg-white flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Quarterly Preventive Overhaul</div>
                      <div className="text-slate-500 text-[11px]">Bearing lubrication, laser alignment, dynamic balance check</div>
                      <div className="text-slate-400 text-[10px] mt-1">Engineer: K. Venkat Rao (Job Card #JC-9821)</div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">{selectedMachine.lastServiceDate}</span>
                  </div>

                  <div className="p-3 rounded-lg border border-slate-200 bg-white flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-slate-900">Pre-Season Operational Benchmark</div>
                      <div className="text-slate-500 text-[11px]">Motor insulation megger test, belt tensioning, thermal scan</div>
                      <div className="text-slate-400 text-[10px] mt-1">Engineer: T. Rama Krishna (Job Card #JC-9402)</div>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500">2026-04-12</span>
                  </div>
                </div>
              </div>
            </Card>
          ) : (
            <div className="p-8 text-center text-slate-500">Select a machine to view specs.</div>
          )}
        </div>
      </div>
    </div>
  );
};
