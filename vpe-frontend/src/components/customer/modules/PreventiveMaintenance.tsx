import React, { useState } from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { INDUSTRY_DASHBOARD_DATA } from '@/data/industryDashboardData';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import {
  Calendar,
  CheckCircle2,
  ShieldCheck,
  Filter,
} from 'lucide-react';

export const PreventiveMaintenance: React.FC = () => {
  const { customer, industry, setActiveTab } = useCustomerSession();
  const industryData = INDUSTRY_DASHBOARD_DATA[industry];
  const [filterStatus, setFilterStatus] = useState<'all' | 'due_soon' | 'scheduled'>('all');

  const filteredSchedules = industryData.maintenanceSchedules.filter((item) => {
    if (filterStatus === 'all') return true;
    return item.status === filterStatus;
  });

  return (
    <div className="space-y-6">
      {/* AMC Coverage Overview Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Comprehensive Gold AMC Active
            </span>
            <span className="text-xs text-slate-400 font-mono">Contract #VPE-AMC-2026-08</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white">
            Smart Preventive Maintenance Engine
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Scheduled machine inspections, vibration audits, and pre-season overhauls customized for <strong className="text-white">{customer.companyName} ({industry})</strong>.
          </p>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-xs space-y-2 shrink-0">
          <div className="text-slate-400">Next Scheduled Audit:</div>
          <div className="text-base font-bold text-amber-400">October 25, 2026</div>
          <div className="text-slate-300">Coverage: 100% On-Site Labor & Alignment Tools</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          <button
            type="button"
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filterStatus === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            All Scheduled Tasks
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('due_soon')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filterStatus === 'due_soon'
                ? 'bg-amber-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            ⚠️ Due in 7 Days
          </button>
          <button
            type="button"
            onClick={() => setFilterStatus('scheduled')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filterStatus === 'scheduled'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            📅 Upcoming (30 Days)
          </button>
        </div>

        <span className="text-xs text-slate-500">
          Showing {filteredSchedules.length} maintenance schedules
        </span>
      </div>

      {/* Maintenance Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSchedules.map((schedule) => (
          <Card key={schedule.id} variant="default" className="flex flex-col justify-between border-slate-200">
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-slate-400">
                    {schedule.category}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">
                    {schedule.machineName}
                  </h3>
                </div>

                <Badge variant={schedule.status === 'due_soon' ? 'amber' : 'info'}>
                  {schedule.status === 'due_soon' ? 'Due Soon' : 'Scheduled'}
                </Badge>
              </div>

              <div className="text-xs font-semibold text-slate-800 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                Task: {schedule.taskName}
              </div>

              {/* Inspection Checklist */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  VPE Engineering Checklist:
                </span>
                <ul className="space-y-1.5">
                  {schedule.checklist.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
                <span>Due: <strong>{schedule.dueDate}</strong></span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveTab('request-repair')}
                className="text-xs"
              >
                Confirm Dispatch
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
