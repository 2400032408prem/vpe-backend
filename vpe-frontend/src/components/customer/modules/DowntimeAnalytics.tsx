import React from 'react';
import { useCustomerSession } from '@/contexts/CustomerSessionContext';
import { INDUSTRY_DASHBOARD_DATA } from '@/data/industryDashboardData';
import { Card, CardTitle } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import {
  TrendingDown,
  TrendingUp,
  BarChart3,
  PieChart,
  Info,
} from 'lucide-react';

export const DowntimeAnalytics: React.FC = () => {
  const { customer, industry } = useCustomerSession();
  const industryData = INDUSTRY_DASHBOARD_DATA[industry];
  const { analytics } = industryData;

  const maxHours = Math.max(...analytics.monthlyDowntimeHours.map((d) => d.hours));
  const totalCost = analytics.costBreakdown.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="space-y-6">
      {/* Demo Data Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900">
        <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold">Sample Demonstration Analytics:</strong> The charts and reliability metrics below represent simulated plant telemetry and historical repair cost indices for <strong className="text-slate-900">{customer.companyName} ({industry})</strong>. In production, these aggregate from authenticated field technician work orders.
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="default" className="p-5 border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase">Operational Uptime</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{analytics.uptimePercentage}%</span>
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +1.2%
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">Industry benchmark: 96.5%</div>
        </Card>

        <Card variant="default" className="p-5 border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase">Mean Time To Repair (MTTR)</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{analytics.mttrHours}h</span>
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-0.5">
              <TrendingDown className="w-3 h-3" /> -35 mins
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500">Average technician on-site resolution</div>
        </Card>

        <Card variant="default" className="p-5 border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase">YTD Maintenance Spend</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">₹{(totalCost).toLocaleString('en-IN')}</span>
            <span className="text-xs text-slate-500">Q2-Q3</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">18% under allocated annual budget</div>
        </Card>

        <Card variant="default" className="p-5 border-slate-200">
          <div className="text-xs font-semibold text-slate-500 uppercase">Preventive vs Unplanned</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-700">82% : 18%</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">Targeting &gt;85% scheduled preventive work</div>
        </Card>
      </div>

      {/* Two Column Visual Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Monthly Downtime Trend Bar Chart (7 cols) */}
        <div className="lg:col-span-7">
          <Card variant="default" className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-600" />
                  <span>Monthly Factory Downtime Hours (Last 6 Months)</span>
                </CardTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Unplanned breakdown hours curtailed through VPE scheduled maintenance
                </p>
              </div>
              <Badge variant="success">Decreasing Trend</Badge>
            </div>

            {/* Pure CSS Bar Chart */}
            <div className="h-56 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-slate-200">
              {analytics.monthlyDowntimeHours.map((item) => {
                const heightPercent = Math.round((item.hours / maxHours) * 100);
                return (
                  <div key={item.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                    <span className="text-[11px] font-bold text-slate-700 group-hover:text-amber-600 transition-colors">
                      {item.hours}h
                    </span>
                    <div
                      className="w-full max-w-[42px] bg-amber-500/80 group-hover:bg-amber-600 rounded-t-lg transition-all duration-300 relative"
                      style={{ height: `${heightPercent}%` }}
                    >
                      <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap pointer-events-none transition-opacity">
                        {item.month}: {item.hours} hours
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-slate-500">{item.month}</span>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>May Baseline: <strong>{analytics.monthlyDowntimeHours[0].hours} hrs</strong></span>
              <span>October Current: <strong className="text-emerald-700">{analytics.monthlyDowntimeHours[analytics.monthlyDowntimeHours.length - 1].hours} hrs (66% reduction)</strong></span>
            </div>
          </Card>
        </div>

        {/* Cost Distribution by Category (5 cols) */}
        <div className="lg:col-span-5">
          <Card variant="default" className="p-6 space-y-5">
            <div>
              <CardTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-blue-600" />
                <span>Repair Cost Breakdown by Component</span>
              </CardTitle>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribution of parts and field labor expenses for {industry}
              </p>
            </div>

            <div className="space-y-4 pt-2">
              {analytics.costBreakdown.map((item, idx) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-slate-800">{item.category}</span>
                    <span className="text-slate-900 font-bold">
                      ₹{item.amount.toLocaleString('en-IN')}{' '}
                      <span className="text-slate-400 font-normal">({item.percentage}%)</span>
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        idx === 0
                          ? 'bg-amber-500'
                          : idx === 1
                          ? 'bg-blue-600'
                          : idx === 2
                          ? 'bg-purple-600'
                          : 'bg-emerald-600'
                      }`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">Total Tracked Expenditure:</span>
              <span className="text-sm font-extrabold text-slate-900">
                ₹{totalCost.toLocaleString('en-IN')}
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
