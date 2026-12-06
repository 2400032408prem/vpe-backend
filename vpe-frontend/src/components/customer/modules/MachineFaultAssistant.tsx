import React, { useState } from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { INDUSTRY_DASHBOARD_DATA } from '@/data/industryDashboardData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import {
  Sparkles,
  ShieldAlert,
  CheckCircle2,
  Wrench,
  ArrowRight,
  HelpCircle,
  Cpu,
} from 'lucide-react';

export const MachineFaultAssistant: React.FC = () => {
  const { industry, setActiveTab } = useCustomerSession();
  const industryData = INDUSTRY_DASHBOARD_DATA[industry];

  const [selectedFaultIndex, setSelectedFaultIndex] = useState<number>(0);
  const [customQuery, setCustomQuery] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzedQuery, setAnalyzedQuery] = useState<string | null>(null);

  const activeDiagnosis = industryData.commonFaults[selectedFaultIndex] || industryData.commonFaults[0];

  const handleRunDiagnosis = (index: number) => {
    setSelectedFaultIndex(index);
    setAnalyzedQuery(null);
    setIsAnalyzing(true);
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 500);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;

    setIsAnalyzing(true);
    setTimeout(() => {
      setAnalyzedQuery(customQuery.trim());
      setIsAnalyzing(false);
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Disclaimer Banner */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-500/20 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Simulated AI Diagnostic Assistant
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-semibold">
                Frontend Demonstration
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 mt-1">
              Demonstrates rule-based diagnostic evaluation for <strong className="text-slate-900">{industry}</strong> machinery. No external AI model API is invoked; diagnostics are mapped to certified VPE field engineering procedures.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 cols): Diagnostic Query & Pre-Configured Symptoms */}
        <div className="lg:col-span-5 space-y-4">
          <Card variant="default">
            <CardHeader className="border-b border-slate-100 pb-3">
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Select {industry} Symptom</span>
              </CardTitle>
              <p className="text-xs text-slate-500">
                Click any common sector failure pattern to evaluate diagnostic steps:
              </p>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5">
              {industryData.commonFaults.map((fault, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleRunDiagnosis(idx)}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition-all ${
                    selectedFaultIndex === idx && !analyzedQuery
                      ? 'border-amber-500 bg-amber-50/70 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-900 truncate pr-2">{fault.machineName}</span>
                    <span
                      className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                        fault.severity === 'critical'
                          ? 'bg-red-100 text-red-700'
                          : fault.severity === 'high'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      {fault.severity}
                    </span>
                  </div>
                  <div className="text-slate-600 mt-1 line-clamp-1">{fault.symptom}</div>
                </button>
              ))}
            </CardContent>
          </Card>

          {/* Custom Query Box */}
          <Card variant="default" className="p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
              <HelpCircle className="w-4 h-4 text-amber-600" />
              <span>Simulate Custom Fault Query</span>
            </div>
            <form onSubmit={handleCustomSubmit} className="space-y-3">
              <input
                type="text"
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                placeholder="e.g. Unusual noise in drive shaft bearing at high speed..."
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <Button
                type="submit"
                variant="outline"
                size="sm"
                fullWidth
                isLoading={isAnalyzing}
                leftIcon={<Sparkles className="w-3.5 h-3.5 text-amber-600" />}
              >
                Analyze Symptom
              </Button>
            </form>
          </Card>
        </div>

        {/* Right Column (7 cols): Diagnostic Assessment Card */}
        <div className="lg:col-span-7">
          <Card variant="default" className="border-slate-200 overflow-hidden">
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="amber">VPE Engineering Diagnosis</Badge>
                  <span className="text-xs text-slate-400 font-mono">Protocol #ENG-DIAG-2026</span>
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white">
                  {analyzedQuery ? analyzedQuery : activeDiagnosis.symptom}
                </h3>
                <p className="text-xs text-slate-300">
                  Target Machine: <strong className="text-white">{activeDiagnosis.machineName}</strong>
                </p>
              </div>

              <div className="text-right shrink-0">
                <span
                  className={`text-xs uppercase font-extrabold px-2.5 py-1 rounded ${
                    activeDiagnosis.severity === 'critical'
                      ? 'bg-red-500 text-white'
                      : 'bg-amber-500 text-slate-950'
                  }`}
                >
                  {activeDiagnosis.severity} Risk
                </span>
              </div>
            </div>

            <CardContent className="p-6 space-y-5">
              {/* Probable Causes */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>Top 3 Probable Mechanical/Electrical Causes</span>
                </h4>
                <div className="space-y-1.5 pl-1">
                  {activeDiagnosis.probableCauses.map((cause, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-slate-100 text-slate-700 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{cause}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safe Mitigation Steps */}
              <div className="space-y-2 bg-emerald-50/60 border border-emerald-200 rounded-xl p-4">
                <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span>Immediate Safe Mitigation (Before Engineer Arrives)</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-emerald-900 list-disc list-inside">
                  {activeDiagnosis.safeMitigation.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>

              {/* Recommended VPE Action */}
              <div className="space-y-1.5">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Wrench className="w-4 h-4 text-blue-600" />
                  <span>Recommended VPE Certified Service Procedure</span>
                </h4>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                  {activeDiagnosis.recommendedVpeAction}
                </p>
              </div>

              {/* Conversion to Repair Ticket */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Need a certified technician dispatched immediately for this issue?
                </span>
                <Button
                  variant="industrial"
                  size="sm"
                  onClick={() => setActiveTab('request-repair')}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Create Work Order Ticket
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
