import React, { useState } from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { RepairStatus } from '@/types/customer';
import {
  Wrench,
  CheckCircle2,
  Phone,
  Play,
  RotateCcw,
  User,
} from 'lucide-react';

const STATUS_STEPS: { key: RepairStatus; label: string; desc: string }[] = [
  { key: 'submitted', label: '1. Request Queued', desc: 'Ticket logged at regional dispatch desk' },
  { key: 'assigned', label: '2. Engineer Assigned', desc: 'Technician assigned with spare parts checklist' },
  { key: 'in_transit', label: '3. En Route (Van)', desc: 'Mobile service van travelling to plant' },
  { key: 'diagnosing', label: '4. On-Site Servicing', desc: 'Vibration testing, alignment & teardown' },
  { key: 'completed', label: '5. Signed-Off', desc: 'Benchmarked test run & digital sign-off' },
];

export const RepairTracking: React.FC = () => {
  const { repairRequests, updateRepairRequestStatus, industry, setActiveTab } = useCustomerSession();
  const [selectedTicketId, setSelectedTicketId] = useState<string>(
    repairRequests[0]?.id || ''
  );

  const activeTicket = repairRequests.find((t) => t.id === selectedTicketId) || repairRequests[0];

  const getCurrentStepIndex = (status: RepairStatus) => {
    return STATUS_STEPS.findIndex((s) => s.key === status);
  };

  const handleSimulateNext = () => {
    if (!activeTicket) return;
    const currentIndex = getCurrentStepIndex(activeTicket.status);
    if (currentIndex < STATUS_STEPS.length - 1) {
      const nextStatus = STATUS_STEPS[currentIndex + 1].key;
      updateRepairRequestStatus(activeTicket.id, nextStatus);
    }
  };

  const handleSimulateReset = () => {
    if (!activeTicket) return;
    updateRepairRequestStatus(activeTicket.id, 'submitted');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Demo Simulation Controls */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">Live Work Order Dispatch</Badge>
            <span className="text-xs font-mono text-slate-500">Industry: {industry}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Repair Request Tracking & Field ETA
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Monitor real-time technician dispatch, travel status, and on-site engineering milestones.
          </p>
        </div>

        {/* Interactive Status Simulation Switcher */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-1.5 shrink-0">
          <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
            <Play className="w-3 h-3 text-amber-600" />
            <span>Interactive Demo: Test Status Flow</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="industrial"
              size="sm"
              onClick={handleSimulateNext}
              disabled={activeTicket?.status === 'completed'}
            >
              Advance Next Stage →
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleSimulateReset}
              title="Reset to submitted"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (4 cols): Ticket Selector */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
            Active & Historical Tickets ({repairRequests.length})
          </h3>

          <div className="space-y-2">
            {repairRequests.map((ticket) => {
              const isSelected = ticket.id === activeTicket?.id;
              return (
                <button
                  key={ticket.id}
                  type="button"
                  onClick={() => setSelectedTicketId(ticket.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-amber-500 bg-amber-50/60 shadow-xs ring-1 ring-amber-400'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-900">{ticket.id}</span>
                    <span
                      className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                        ticket.status === 'completed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : ticket.status === 'in_transit'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {ticket.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-slate-800 mt-1 truncate">
                    {ticket.machineName}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {ticket.malfunctionType}
                  </div>
                </button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            fullWidth
            onClick={() => setActiveTab('request-repair')}
            leftIcon={<Wrench className="w-4 h-4" />}
          >
            Create New Repair Ticket
          </Button>
        </div>

        {/* Right Column (8 cols): Progress Stepper & Details */}
        <div className="lg:col-span-8 space-y-6">
          {activeTicket ? (
            <Card variant="default" className="p-6 space-y-6">
              {/* Ticket Header */}
              <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-extrabold text-slate-900">{activeTicket.id}</span>
                    <Badge
                      variant={
                        activeTicket.urgency === 'critical'
                          ? 'danger'
                          : activeTicket.urgency === 'high'
                          ? 'amber'
                          : 'default'
                      }
                    >
                      {activeTicket.urgency.toUpperCase()} PRIORITY
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">
                    {activeTicket.machineName} — {activeTicket.malfunctionType}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Logged: {activeTicket.createdAt} • Category: {activeTicket.machineCategory}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-xs text-slate-500">Current Phase</div>
                  <div className="text-sm font-bold text-amber-700 uppercase">
                    {activeTicket.status.replace('_', ' ')}
                  </div>
                </div>
              </div>

              {/* Multi-Step Visual Progress Stepper */}
              <div className="py-2">
                <div className="relative">
                  {/* Progress Line */}
                  <div className="absolute top-4 left-4 right-4 h-0.5 bg-slate-200 -z-0" />
                  <div
                    className="absolute top-4 left-4 h-0.5 bg-amber-500 transition-all duration-300 -z-0"
                    style={{
                      width: `${(getCurrentStepIndex(activeTicket.status) / (STATUS_STEPS.length - 1)) * 100}%`,
                    }}
                  />

                  {/* Step Points */}
                  <div className="flex items-start justify-between relative z-10">
                    {STATUS_STEPS.map((step, idx) => {
                      const currentIndex = getCurrentStepIndex(activeTicket.status);
                      const isDone = idx < currentIndex;
                      const isCurrent = idx === currentIndex;

                      return (
                        <div key={step.key} className="flex flex-col items-center text-center max-w-[80px]">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                              isDone
                                ? 'bg-emerald-600 text-white'
                                : isCurrent
                                ? 'bg-amber-500 text-slate-950 ring-4 ring-amber-100'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                          </div>
                          <span
                            className={`text-[10px] font-semibold mt-2 ${
                              isCurrent ? 'text-slate-900 font-bold' : 'text-slate-500'
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Assigned Engineer Card */}
              {activeTicket.assignedEngineer && (
                <div className="bg-slate-900 text-white rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-xs">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
                          Assigned Lead Field Engineer
                        </div>
                        <div className="text-sm font-bold">{activeTicket.assignedEngineer.name}</div>
                      </div>
                    </div>

                    <a
                      href={`tel:${activeTicket.assignedEngineer.phone}`}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-white font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-amber-400" />
                      <span>{activeTicket.assignedEngineer.phone}</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-800">
                    <div>
                      <span className="text-slate-400">Certification:</span>{' '}
                      <span className="text-slate-200">{activeTicket.assignedEngineer.badge}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Live ETA:</span>{' '}
                      <span className="text-amber-300 font-semibold">{activeTicket.assignedEngineer.eta}</span>
                    </div>
                  </div>

                  {activeTicket.notes && (
                    <div className="text-xs text-slate-300 bg-slate-800/80 p-2.5 rounded-lg border border-slate-700">
                      <strong>Technician Notes:</strong> {activeTicket.notes}
                    </div>
                  )}
                </div>
              )}

              {/* Problem Breakdown Details */}
              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-2 text-xs">
                <div className="font-bold text-slate-900">Recorded Malfunction Symptoms:</div>
                <p className="text-slate-700 leading-relaxed">{activeTicket.problemDescription}</p>
                <div className="flex flex-wrap gap-4 pt-1 text-slate-500">
                  <div>Preferred Date: <strong>{activeTicket.preferredDate}</strong></div>
                  <div>Shift: <strong>{activeTicket.preferredShift}</strong></div>
                  {activeTicket.photoCount && (
                    <div>Attached Photos: <strong>{activeTicket.photoCount} files</strong></div>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            <div className="p-8 text-center text-slate-500">No active tickets found.</div>
          )}
        </div>
      </div>
    </div>
  );
};
