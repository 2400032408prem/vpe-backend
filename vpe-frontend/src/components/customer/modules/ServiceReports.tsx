import React, { useState } from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { ServiceReport } from '@/types/customer';
import {
  Download,
  CheckCircle2,
  Eye,
  X,
  ShieldCheck,
  Info,
} from 'lucide-react';

export const ServiceReports: React.FC = () => {
  const { customer, industry, serviceReports } = useCustomerSession();
  const [selectedReport, setSelectedReport] = useState<ServiceReport | null>(null);

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">Commercial Documents</Badge>
            <span className="text-xs font-mono text-slate-500">{industry}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Service Reports & Tax Invoices
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Certified on-site engineering job cards, replaced parts registries, and itemized GST tax invoices.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 flex items-start gap-2 max-w-sm shrink-0">
          <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>
            <strong>Demo Documents:</strong> Click "View Digital Sign-Off" to inspect full job details and replaced parts receipts.
          </span>
        </div>
      </div>

      {/* Reports Table Card */}
      <Card variant="default">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase font-semibold text-[11px] tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Invoice / Report ID</th>
                <th className="py-3.5 px-4">Service Date</th>
                <th className="py-3.5 px-4">Serviced Equipment</th>
                <th className="py-3.5 px-4">Lead Engineer</th>
                <th className="py-3.5 px-4">Billed Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {serviceReports.map((report) => (
                <tr key={report.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-4 px-4 font-mono font-bold text-slate-900">
                    {report.id}
                  </td>
                  <td className="py-4 px-4 text-slate-600">
                    {report.date}
                  </td>
                  <td className="py-4 px-4 font-medium text-slate-900">
                    {report.machineName}
                  </td>
                  <td className="py-4 px-4 text-slate-600">
                    {report.engineerName}
                  </td>
                  <td className="py-4 px-4 font-extrabold text-slate-900">
                    ₹{report.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {report.paymentStatus}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedReport(report)}
                      leftIcon={<Eye className="w-3.5 h-3.5" />}
                    >
                      View Sign-Off
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Interactive Modal: Service Sign-Off Sheet */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {selectedReport.id}
                  </span>
                  <span className="text-xs text-slate-500">Ticket: {selectedReport.ticketId}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mt-1">
                  VPE Field Engineering Sign-Off Report
                </h3>
                <p className="text-xs text-slate-500">
                  Customer: <strong>{customer.companyName}</strong> • GSTIN: {selectedReport.gstin}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scope of Work */}
            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider">
                Engineering Procedures Executed:
              </h4>
              <ul className="space-y-1.5 pl-1">
                {selectedReport.workDone.map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Replaced Parts */}
            <div className="space-y-2 text-xs">
              <h4 className="font-bold text-slate-900 uppercase tracking-wider">
                Certified Parts & Consumables Supplied:
              </h4>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-1">
                {selectedReport.partsReplaced.map((part, i) => (
                  <div key={i} className="text-slate-800 font-mono text-[11px]">
                    • {part}
                  </div>
                ))}
              </div>
            </div>

            {/* Billing Summary */}
            <div className="bg-amber-50/60 rounded-xl p-4 border border-amber-200 text-xs flex justify-between items-center">
              <div>
                <div className="text-slate-600">Lead Field Engineer: <strong>{selectedReport.engineerName}</strong></div>
                <div className="text-slate-500">Labor Recorded: {selectedReport.laborHours} billable hours</div>
              </div>
              <div className="text-right">
                <div className="text-slate-500">Total Tax Invoice Amount:</div>
                <div className="text-lg font-extrabold text-slate-900">
                  ₹{selectedReport.totalAmount.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Digital Stamp Sign-off */}
            <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/40 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-900">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="font-bold">Digital Customer Sign-Off Verified</div>
                  <div className="text-[11px] text-emerald-700">Acknowledged by Plant Shift Manager • Digital Hash: #AP-VPE-9042</div>
                </div>
              </div>
              <span className="px-2 py-1 rounded bg-emerald-600 text-white font-bold text-[10px] uppercase">
                Verified
              </span>
            </div>

            {/* Modal Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setSelectedReport(null)}
              >
                Close
              </Button>
              <Button
                variant="industrial"
                size="md"
                onClick={() => alert(`Simulated Download: Tax Invoice ${selectedReport.id}.pdf`)}
                leftIcon={<Download className="w-4 h-4" />}
              >
                Download PDF (Demo)
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
