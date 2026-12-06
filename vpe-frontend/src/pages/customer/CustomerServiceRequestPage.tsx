import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/routes/paths';
import { RepairRequestForm } from '@/components/customer/modules/RepairRequestForm';
import { ArrowLeft } from 'lucide-react';

export const CustomerServiceRequestPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Link
          to={ROUTES.CUSTOMER.DASHBOARD}
          className="hover:text-slate-900 transition-colors flex items-center gap-1 font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard Overview</span>
        </Link>
      </div>

      <RepairRequestForm />
    </div>
  );
};
