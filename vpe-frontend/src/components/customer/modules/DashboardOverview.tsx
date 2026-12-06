import React from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { INDUSTRY_DASHBOARD_DATA } from '@/data/industryDashboardData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import {
  Wrench,
  Activity,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Building2,
  Layers,
} from 'lucide-react';

export const DashboardOverview: React.FC = () => {
  const { customer, industry, repairRequests, setActiveTab } = useCustomerSession();
  const industryData = INDUSTRY_DASHBOARD_DATA[industry];

  const activeTickets = repairRequests.filter((r) => r.status !== 'completed');
  const latestActiveTicket = activeTickets[0] || repairRequests[0];
  const warningMachines = industryData.machines.filter((m) => m.status === 'warning' || m.status === 'critical');

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-amber-500/10 pointer-events-none blur-3xl" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {industry}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Plant Code: {industryData.id.toUpperCase()}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                Live Plant Session
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Welcome, {customer.contactPerson}
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              <strong className="text-white font-semibold">{customer.companyName}</strong> — {industryData.tagline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="industrial"
              size="md"
              onClick={() => setActiveTab('request-repair')}
              leftIcon={<Wrench className="w-4 h-4" />}
            >
              Request Repair
            </Button>
            <Button
              variant="outline"
              size="md"
              className="bg-slate-800/80 hover:bg-slate-700 text-white border-slate-700"
              onClick={() => setActiveTab('ai-fault-assistant')}
              leftIcon={<Sparkles className="w-4 h-4 text-amber-400" />}
            >
              AI Fault Assistant
            </Button>
          </div>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="default" className="p-5 border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Work Orders</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{activeTickets.length}</span>
            <span className="text-xs text-slate-500">tickets in progress</span>
          </div>
          <div className="mt-2 text-xs text-amber-700 flex items-center gap-1">
            <span>Priority: 1 Emergency Dispatch</span>
          </div>
        </Card>

        <Card variant="default" className="p-5 border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Plant Uptime</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{industryData.analytics.uptimePercentage}%</span>
            <span className="text-xs text-emerald-600 font-semibold">+0.4% this month</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            MTTR: {industryData.analytics.mttrHours} hours avg response
          </div>
        </Card>

        <Card variant="default" className="p-5 border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Maintenance Due</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              {industryData.maintenanceSchedules.filter((s) => s.status === 'due_soon').length}
            </span>
            <span className="text-xs text-slate-500">units in next 7 days</span>
          </div>
          <div className="mt-2 text-xs text-blue-700 flex items-center gap-1">
            <span>AMC Contract #VPE-2026 Active</span>
          </div>
        </Card>

        <Card variant="default" className="p-5 border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Monitored Machines</span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{industryData.machines.length}</span>
            <span className="text-xs text-slate-500">registered units</span>
          </div>
          <div className="mt-2 text-xs text-slate-500">
            {warningMachines.length > 0 ? (
              <span className="text-amber-600 font-medium">⚠️ {warningMachines.length} require inspection</span>
            ) : (
              <span className="text-emerald-600 font-medium">✅ All units nominal</span>
            )}
          </div>
        </Card>
      </div>

      {/* Active Service Ticket Alert Banner */}
      {latestActiveTicket && (
        <Card variant="industrial" className="border-amber-300 bg-amber-50/50 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="amber">Live Work Order</Badge>
                <span className="text-xs font-mono font-bold text-slate-900">{latestActiveTicket.id}</span>
                <span className="text-xs text-slate-500">• {latestActiveTicket.createdAt}</span>
              </div>
              <h4 className="text-base font-bold text-slate-900">
                {latestActiveTicket.machineName} — {latestActiveTicket.malfunctionType}
              </h4>
              <p className="text-xs text-slate-600">
                <strong>Status:</strong>{' '}
                <span className="text-amber-800 font-semibold uppercase">{latestActiveTicket.status.replace('_', ' ')}</span>
                {latestActiveTicket.assignedEngineer?.eta && (
                  <span> • {latestActiveTicket.assignedEngineer.eta}</span>
                )}
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab('repair-tracking')}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Track Ticket
            </Button>
          </div>
        </Card>
      )}

      {/* Grid: Machinery Snapshot & Sector Solutions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Machinery Status Roster (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card variant="default">
            <CardHeader className="border-b border-slate-100 pb-3 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-slate-900">
                  {industry} Machinery Fleet Status
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Real-time health scores and operating hours for {customer.companyName}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActiveTab('my-machines')}
                className="text-xs text-amber-700 hover:text-amber-800"
              >
                View All ({industryData.machines.length}) →
              </Button>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-slate-100">
              {industryData.machines.slice(0, 4).map((machine) => (
                <div key={machine.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors">
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-slate-900 truncate">{machine.name}</span>
                      <span className="text-[11px] font-mono text-slate-400">{machine.serialNo}</span>
                    </div>
                    <div className="text-xs text-slate-500 truncate">{machine.category} • {machine.operatingHours} operating hrs</div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-900">{machine.healthScore}%</div>
                      <div className="text-[10px] text-slate-400">Health</div>
                    </div>
                    {machine.status === 'operational' ? (
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Nominal
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Check
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Quick Diagnostics & Preventive Actions (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card variant="default">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>AI Machine Fault Assistant</span>
              </CardTitle>
              <p className="text-xs text-slate-500">
                Instant simulated engineering diagnosis tailored to {industry}
              </p>
            </CardHeader>
            <CardContent className="p-5 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Experiencing unexpected vibration, thermal spikes, or mechanical lag? Select an industry symptom to evaluate safe mitigations before field engineers arrive.
              </p>

              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                  Frequently Diagnosed in {industry}:
                </span>
                {industryData.commonFaults.slice(0, 2).map((fault, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveTab('ai-fault-assistant')}
                    className="w-full text-left p-2.5 rounded-lg border border-slate-200 hover:border-amber-300 hover:bg-amber-50/40 transition-colors text-xs text-slate-800 flex items-center justify-between group"
                  >
                    <span className="truncate pr-2 font-medium">{fault.symptom}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 shrink-0" />
                  </button>
                ))}
              </div>

              <Button
                variant="industrial"
                size="sm"
                fullWidth
                onClick={() => setActiveTab('ai-fault-assistant')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Launch Diagnostic Assistant
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
