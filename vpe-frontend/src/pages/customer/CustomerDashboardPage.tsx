import React from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { INDUSTRY_OPTIONS, IndustryType } from '@/types/customer';
import {
  DashboardOverview,
  RepairRequestForm,
  MachineFaultAssistant,
  RepairTracking,
  PreventiveMaintenance,
  DowntimeAnalytics,
  MyMachines,
  ServiceReports,
  NotificationsReviews,
  CompanyProfile,
} from '@/components/customer/modules';
import {
  LayoutDashboard,
  Wrench,
  Sparkles,
  Truck,
  Calendar,
  BarChart3,
  Layers,
  FileText,
  Bell,
  Settings,
  Building2,
  ChevronDown,
} from 'lucide-react';

interface TabConfig {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}

const DASHBOARD_TABS: TabConfig[] = [
  { id: 'overview', label: 'Dashboard Overview', shortLabel: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
  { id: 'request-repair', label: 'Request a Repair', shortLabel: 'Request Repair', icon: <Wrench className="w-4 h-4" /> },
  { id: 'ai-fault-assistant', label: 'AI Fault Assistant', shortLabel: 'AI Assistant', icon: <Sparkles className="w-4 h-4 text-amber-500" /> },
  { id: 'repair-tracking', label: 'Repair Tracking', shortLabel: 'Tracking', icon: <Truck className="w-4 h-4" /> },
  { id: 'preventive-maintenance', label: 'Preventive Maintenance', shortLabel: 'Maintenance', icon: <Calendar className="w-4 h-4" /> },
  { id: 'downtime-analytics', label: 'Downtime & Cost Analytics', shortLabel: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
  { id: 'my-machines', label: 'My Machines & History', shortLabel: 'My Machines', icon: <Layers className="w-4 h-4" /> },
  { id: 'service-reports', label: 'Reports & Invoices', shortLabel: 'Reports', icon: <FileText className="w-4 h-4" /> },
  { id: 'notifications-reviews', label: 'Notifications & Reviews', shortLabel: 'Alerts', icon: <Bell className="w-4 h-4" /> },
  { id: 'company-profile', label: 'Company Profile & Settings', shortLabel: 'Settings', icon: <Settings className="w-4 h-4" /> },
];

export const CustomerDashboardPage: React.FC = () => {
  const { customer, industry, setIndustry, activeTab, setActiveTab, notifications } = useCustomerSession();
  const unreadAlerts = notifications.filter((n) => !n.read).length;

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'overview':
        return <DashboardOverview />;
      case 'request-repair':
        return <RepairRequestForm />;
      case 'ai-fault-assistant':
        return <MachineFaultAssistant />;
      case 'repair-tracking':
        return <RepairTracking />;
      case 'preventive-maintenance':
        return <PreventiveMaintenance />;
      case 'downtime-analytics':
        return <DowntimeAnalytics />;
      case 'my-machines':
        return <MyMachines />;
      case 'service-reports':
        return <ServiceReports />;
      case 'notifications-reviews':
        return <NotificationsReviews />;
      case 'company-profile':
        return <CompanyProfile />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Application Bar Header & Industry Quick Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-900 text-white flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              {customer.companyName}
            </span>
            <span className="text-xs font-mono text-slate-500">
              Shift: Morning • 24x7 Operations
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200 font-semibold">
              Frontend Demonstration Mode
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Customer Service & Industrial Asset Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Authenticated plant manager: <strong className="text-slate-900">{customer.contactPerson}</strong> ({customer.location})
          </p>
        </div>

        {/* Live Industry Switcher Dropdown */}
        <div className="flex items-center gap-2 shrink-0 bg-slate-50 border border-slate-200 p-2 rounded-xl">
          <span className="text-xs font-bold text-slate-700 whitespace-nowrap pl-1">
            Industry Sector:
          </span>
          <div className="relative">
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value as IndustryType)}
              className="appearance-none bg-white text-xs font-bold text-slate-900 pl-3 pr-8 py-2 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer shadow-2xs"
            >
              {INDUSTRY_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* 10 Modular Tabs Navigation Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-xs">
        {/* Mobile Dropdown for small screens */}
        <div className="block lg:hidden p-2">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
            Select Portal Module:
          </label>
          <div className="relative">
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value)}
              className="w-full appearance-none bg-slate-50 text-xs font-bold text-slate-900 pl-3 pr-8 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {DASHBOARD_TABS.map((tab) => (
                <option key={tab.id} value={tab.id}>
                  {tab.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Desktop / Tablet Scrollable Tabs Bar */}
        <nav
          className="hidden lg:flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin"
          aria-label="Dashboard Modules"
        >
          {DASHBOARD_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.shortLabel}</span>
                {tab.id === 'notifications-reviews' && unreadAlerts > 0 && (
                  <span className="w-4 h-4 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold flex items-center justify-center">
                    {unreadAlerts}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Active Module Container */}
      <main id="dashboard-active-module">
        {renderActiveModule()}
      </main>
    </div>
  );
};
