import React, { useState, FormEvent, ChangeEvent } from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { INDUSTRY_DASHBOARD_DATA } from '@/data/industryDashboardData';
import { Card } from '@/components/common/Card';
import { FormField } from '@/components/common/Form/FormField';
import { Input } from '@/components/common/Form/Input';
import { Select } from '@/components/common/Form/Select';
import { Textarea } from '@/components/common/Form/Textarea';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { UrgencyLevel, RepairRequest } from '@/types/customer';
import {
  Camera,
  CheckCircle2,
  ArrowRight,
  Info,
  X,
} from 'lucide-react';

const DEFAULT_SERVICE_DATE = '2026-10-15';

export const RepairRequestForm: React.FC = () => {
  const { customer, industry, addRepairRequest, setActiveTab } = useCustomerSession();
  const industryData = INDUSTRY_DASHBOARD_DATA[industry];

  const [selectedMachineId, setSelectedMachineId] = useState<string>('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('high');
  const [malfunctionType, setMalfunctionType] = useState<string>('');
  const [problemDescription, setProblemDescription] = useState<string>('');
  const [preferredDate, setPreferredDate] = useState<string>(DEFAULT_SERVICE_DATE);
  const [preferredShift, setPreferredShift] = useState<RepairRequest['preferredShift']>(
    'Morning (08:00 - 13:00)'
  );

  const [photos, setPhotos] = useState<string[]>([
    'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=300&q=80',
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<RepairRequest | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedMachine = industryData.machines.find((m) => m.id === selectedMachineId);

  const handlePhotoUploadMock = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      // Simulate adding preview thumbnail
      const mockThumb = 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?auto=format&fit=crop&w=300&q=80';
      setPhotos((prev) => [...prev, mockThumb]);
    }
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!selectedMachineId) {
      errs.machine = 'Please select a machine from your plant roster.';
    }
    if (!malfunctionType.trim()) {
      errs.malfunctionType = 'Please specify the malfunction category or symptom.';
    }
    if (!problemDescription.trim() || problemDescription.trim().length < 15) {
      errs.problemDescription = 'Please provide detailed breakdown symptoms (minimum 15 characters).';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const machine = selectedMachine || industryData.machines[0];
      const newTicket = addRepairRequest({
        machineId: machine.id,
        machineName: machine.name,
        machineCategory: machine.category,
        urgency,
        malfunctionType: malfunctionType.trim(),
        problemDescription: problemDescription.trim(),
        preferredDate,
        preferredShift,
        photoCount: photos.length,
      });

      setSubmittedTicket(newTicket);
      setIsSubmitting(false);
    }, 400);
  };

  // SUCCESS SUBMISSION VIEW
  if (submittedTicket) {
    return (
      <Card variant="default" className="border-emerald-200 bg-emerald-50/30 p-6 sm:p-10 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2 max-w-xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            Work Order #{submittedTicket.id}
          </div>
          <h3 className="text-2xl font-extrabold text-slate-900">Repair Ticket Queued for Dispatch</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Your emergency service request for <strong className="text-slate-900">{submittedTicket.machineName}</strong> has been logged.
            The nearest VPE field service team for <strong className="text-slate-900">{customer.companyName}</strong> has been notified.
          </p>
        </div>

        {/* Dispatch Summary Box */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 max-w-lg mx-auto text-left space-y-3 text-xs sm:text-sm">
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Industry & Sector:</span>
            <span className="font-semibold text-slate-800">{industry}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Urgency Level:</span>
            <span className="font-bold text-red-600 uppercase">{submittedTicket.urgency}</span>
          </div>
          <div className="flex justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Preferred Shift:</span>
            <span className="font-medium text-slate-800">{submittedTicket.preferredShift} ({submittedTicket.preferredDate})</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Current Status:</span>
            <span className="font-semibold text-amber-700">Engineer Assignment Pending</span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button
            variant="industrial"
            size="md"
            onClick={() => setActiveTab('repair-tracking')}
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Track in Repair Timeline
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => {
              setSubmittedTicket(null);
              setSelectedMachineId('');
              setMalfunctionType('');
              setProblemDescription('');
            }}
          >
            Submit Another Request
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Info Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">Service Request Desk</Badge>
            <span className="text-xs font-mono text-slate-500">Industry: {industry}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Request Equipment Repair & Dispatch
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Log machine symptoms, upload site photos, and schedule an on-site VPE field service team.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 flex items-start gap-2 max-w-sm shrink-0">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Demo Mode:</strong> Submitted tickets are stored in your active session queue and can be tracked in the live tracker.
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card variant="default" className="p-6 sm:p-8 space-y-6">
          {/* Step 1: Equipment Selection */}
          <div className="border-b border-slate-100 pb-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">1</span>
              <h3 className="text-base font-bold text-slate-900">Select Plant Equipment</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                id="req-machine"
                label={`Machine in ${customer.companyName}`}
                required
                error={errors.machine}
              >
                <Select
                  id="req-machine"
                  name="machine"
                  value={selectedMachineId}
                  onChange={(e) => setSelectedMachineId(e.target.value)}
                  error={Boolean(errors.machine)}
                  placeholder="Select machine from your plant..."
                  options={industryData.machines.map((m) => ({
                    value: m.id,
                    label: `${m.name} (${m.serialNo})`,
                  }))}
                />
              </FormField>

              <FormField
                id="req-urgency"
                label="Breakdown Urgency & Impact"
                required
              >
                <Select
                  id="req-urgency"
                  name="urgency"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value as UrgencyLevel)}
                  options={[
                    { value: 'critical', label: '🚨 Critical — Production Line Halted' },
                    { value: 'high', label: '⚠️ High — Operating with Heavy Vibration / Heat' },
                    { value: 'medium', label: '🟡 Medium — Degraded Performance / Maintenance Due' },
                    { value: 'low', label: '🔵 Low — Scheduled Inspection / Minor Adjustments' },
                  ]}
                />
              </FormField>
            </div>

            {selectedMachine && (
              <div className="bg-slate-50 rounded-lg p-3.5 border border-slate-200 text-xs text-slate-700 space-y-1">
                <div className="font-semibold text-slate-900">Machine Details:</div>
                <div>Model: <span className="font-mono">{selectedMachine.model}</span> | Category: {selectedMachine.category}</div>
                <div>Specs: {selectedMachine.specifications}</div>
                <div>Current Health Score: <strong className="text-slate-900">{selectedMachine.healthScore}%</strong> | Operating: {selectedMachine.operatingHours} hrs</div>
              </div>
            )}
          </div>

          {/* Step 2: Symptom & Breakdown Details */}
          <div className="border-b border-slate-100 pb-5 space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">2</span>
              <h3 className="text-base font-bold text-slate-900">Describe Machine Malfunction</h3>
            </div>

            <FormField
              id="req-malfunction"
              label="Primary Symptom / Failure Type"
              required
              error={errors.malfunctionType}
            >
              <Input
                id="req-malfunction"
                name="malfunctionType"
                placeholder="e.g. Excessive Bearing Vibration / Oil Seal Failure / Motor Overheating"
                value={malfunctionType}
                onChange={(e) => setMalfunctionType(e.target.value)}
                error={Boolean(errors.malfunctionType)}
              />
            </FormField>

            <FormField
              id="req-desc"
              label="Detailed Problem Description & Observations"
              required
              error={errors.problemDescription}
              helperText="Note noise characteristics, temperature readings, abnormal sounds, or previous maintenance notes."
            >
              <Textarea
                id="req-desc"
                name="problemDescription"
                rows={4}
                placeholder="Describe what occurred, shift timings, unusual sounds, and current machine status..."
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                error={Boolean(errors.problemDescription)}
              />
            </FormField>
          </div>

          {/* Step 3: Preferred Service Schedule & Photos */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">3</span>
              <h3 className="text-base font-bold text-slate-900">Preferred Schedule & Photos</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField id="req-date" label="Preferred Service Date" required>
                <Input
                  id="req-date"
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />
              </FormField>

              <FormField id="req-shift" label="Preferred Shift Window" required>
                <Select
                  id="req-shift"
                  value={preferredShift}
                  onChange={(e) => setPreferredShift(e.target.value as RepairRequest['preferredShift'])}
                  options={[
                    { value: 'Morning (08:00 - 13:00)', label: 'Morning Shift (08:00 - 13:00)' },
                    { value: 'Afternoon (13:00 - 18:00)', label: 'Afternoon Shift (13:00 - 18:00)' },
                    { value: 'Emergency 24x7', label: 'Emergency 24x7 Rapid Dispatch' },
                  ]}
                />
              </FormField>
            </div>

            {/* Photo Upload Mockup */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-700">
                Site Photos / Fault Images (Optional — Demo Mockup)
              </label>
              
              <div className="flex flex-wrap items-center gap-3">
                {photos.map((src, idx) => (
                  <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-300 group">
                    <img src={src} alt="Machine fault sample" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute top-1 right-1 w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity"
                      title="Remove Photo"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                <label className="w-20 h-20 rounded-lg border-2 border-dashed border-slate-300 hover:border-amber-500 hover:bg-amber-50/30 flex flex-col items-center justify-center cursor-pointer transition-colors text-slate-400 hover:text-amber-600">
                  <Camera className="w-5 h-5" />
                  <span className="text-[10px] font-medium mt-1">Add Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUploadMock}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="text-[11px] text-slate-400">
                Simulated upload: Click "Add Photo" to append mock plant camera captures.
              </p>
            </div>
          </div>

          {/* Submit Action Bar */}
          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs text-slate-500">
              Dispatches coordinate directly from VPE Rajahmundry Regional Service Hub.
            </div>

            <Button
              type="submit"
              variant="industrial"
              size="lg"
              isLoading={isSubmitting}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Submit Service Request
            </Button>
          </div>
        </Card>
      </form>
    </div>
  );
};
