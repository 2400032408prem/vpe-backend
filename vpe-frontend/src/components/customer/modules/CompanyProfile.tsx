import React, { useState } from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { FormField } from '@/components/common/Form/FormField';
import { Input } from '@/components/common/Form/Input';
import { Select } from '@/components/common/Form/Select';
import { IndustryType, INDUSTRY_OPTIONS } from '@/types/customer';
import {
  Building2,
  MapPin,
  FileText,
  User,
  Phone,
  Mail,
  CheckCircle2,
  LogOut,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/routes/paths';

export const CompanyProfile: React.FC = () => {
  const navigate = useNavigate();
  const { customer, industry, setIndustry, updateProfile, logout } = useCustomerSession();

  const [formData, setFormData] = useState({
    companyName: customer.companyName,
    industry: customer.industry,
    location: customer.location,
    gstin: customer.gstin || '',
    contactPerson: customer.contactPerson,
    mobile: customer.mobile,
    email: customer.email,
  });

  const [isSaved, setIsSaved] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      companyName: formData.companyName,
      industry: formData.industry as IndustryType,
      location: formData.location,
      gstin: formData.gstin || undefined,
      contactPerson: formData.contactPerson,
      mobile: formData.mobile,
      email: formData.email,
    });
    setIndustry(formData.industry as IndustryType);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate(ROUTES.AUTH.LOGIN);
  };

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="amber">Plant Corporate Account</Badge>
            <span className="text-xs font-mono text-slate-500">Live Browser Session</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
            Company Profile & Industrial Settings
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Manage authorized plant dispatch coordinates, GST billing credentials, and sector configurations.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 shrink-0"
          leftIcon={<LogOut className="w-4 h-4" />}
        >
          Reset Demo / Sign Out
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Settings Form (8 cols) */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSubmit}>
            <Card variant="default" className="p-6 sm:p-8 space-y-6">
              {isSaved && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Profile updated successfully! Dashboard machines and analytics adapted to your changes.</span>
                </div>
              )}

              {/* Company & Industry Section */}
              <div className="border-b border-slate-100 pb-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Corporate Facility Details
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField id="prof-company" label="Company / Mill Name" required>
                    <Input
                      id="prof-company"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleChange}
                      leftIcon={<Building2 className="w-4 h-4 text-slate-400" />}
                    />
                  </FormField>

                  <FormField id="prof-industry" label="Industrial Sector (Adaptive)" required>
                    <Select
                      id="prof-industry"
                      name="industry"
                      value={formData.industry}
                      onChange={handleChange}
                      options={INDUSTRY_OPTIONS.map((opt) => ({
                        value: opt,
                        label: opt,
                      }))}
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField id="prof-location" label="Plant Location & Address" required>
                    <Input
                      id="prof-location"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      leftIcon={<MapPin className="w-4 h-4 text-slate-400" />}
                    />
                  </FormField>

                  <FormField id="prof-gstin" label="GSTIN Identification">
                    <Input
                      id="prof-gstin"
                      name="gstin"
                      value={formData.gstin}
                      onChange={handleChange}
                      leftIcon={<FileText className="w-4 h-4 text-slate-400" />}
                    />
                  </FormField>
                </div>
              </div>

              {/* Authorized Personnel Section */}
              <div className="border-b border-slate-100 pb-5 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Authorized Facility Contact
                </h3>

                <FormField id="prof-contact" label="Primary Contact Person & Title" required>
                  <Input
                    id="prof-contact"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleChange}
                    leftIcon={<User className="w-4 h-4 text-slate-400" />}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField id="prof-mobile" label="Emergency Contact Mobile" required>
                    <Input
                      id="prof-mobile"
                      name="mobile"
                      value={formData.mobile}
                      onChange={handleChange}
                      leftIcon={<Phone className="w-4 h-4 text-slate-400" />}
                    />
                  </FormField>

                  <FormField id="prof-email" label="Official Business Email" required>
                    <Input
                      id="prof-email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      leftIcon={<Mail className="w-4 h-4 text-slate-400" />}
                    />
                  </FormField>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="submit" variant="industrial" size="md">
                  Save Changes to Demo Session
                </Button>
              </div>
            </Card>
          </form>
        </div>

        {/* Quick Industry Switcher Sidebar (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <Card variant="industrial" className="p-5 space-y-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <h4>Instant Sector Switcher</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Quickly preview how the entire Customer Dashboard, machinery roster, and AI diagnostics adapt across the 4 supported industries:
            </p>

            <div className="space-y-2 pt-1">
              {INDUSTRY_OPTIONS.map((ind) => (
                <button
                  key={ind}
                  type="button"
                  onClick={() => {
                    setIndustry(ind);
                    setFormData((prev) => ({ ...prev, industry: ind }));
                  }}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs font-semibold transition-all flex items-center justify-between ${
                    industry === ind
                      ? 'border-amber-500 bg-amber-50 text-amber-950 ring-1 ring-amber-400'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span>{ind}</span>
                  {industry === ind && <span className="text-[10px] text-amber-700">Active ✓</span>}
                </button>
              ))}
            </div>
          </Card>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 space-y-2">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <span>Data Governance & Session Scope</span>
            </div>
            <p className="leading-relaxed">
              Updates made here are scoped to your local browser <code className="font-mono text-slate-800">sessionStorage</code>. No external server requests or passwords are transmitted.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
