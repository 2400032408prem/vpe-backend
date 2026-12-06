import React, { createContext, useState, useEffect, ReactNode } from 'react';
import {
  CustomerProfile,
  IndustryType,
  RepairRequest,
  ServiceReport,
  NotificationItem,
  CustomerReview,
  RepairStatus,
} from '@/types/customer';
import {
  DEFAULT_DEMO_CUSTOMER,
  INITIAL_DEMO_REQUESTS,
  INITIAL_DEMO_REPORTS,
} from '@/data/industryDashboardData';

interface CustomerSessionContextType {
  customer: CustomerProfile;
  industry: IndustryType;
  repairRequests: RepairRequest[];
  serviceReports: ServiceReport[];
  notifications: NotificationItem[];
  reviews: CustomerReview[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setIndustry: (industry: IndustryType) => void;
  updateProfile: (profile: Partial<CustomerProfile>) => void;
  addRepairRequest: (
    req: Omit<RepairRequest, 'id' | 'createdAt' | 'status'>
  ) => RepairRequest;
  updateRepairRequestStatus: (id: string, status: RepairStatus) => void;
  addReview: (review: Omit<CustomerReview, 'id' | 'date'>) => void;
  markNotificationRead: (id: string) => void;
  loginDemo: (profile: CustomerProfile) => void;
  logout: () => void;
}

const STORAGE_KEY_PROFILE = 'vpe_demo_customer_profile';
const STORAGE_KEY_REQUESTS = 'vpe_demo_repair_requests';

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Service Van En Route',
    description: 'Senior Engineer K. Venkat Rao has been dispatched for Ticket #VPE-TKT-2026-8812. ETA: 45 minutes.',
    timestamp: '25 mins ago',
    type: 'alert',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Preventive Maintenance Due in 7 Days',
    description: 'Scheduled bearing lubrication & roll parallelism check due on Oct 25, 2026.',
    timestamp: '2 hours ago',
    type: 'reminder',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Service Tax Invoice #VPE-REP-2026-4401 Ready',
    description: 'Service sign-off sheet and tax invoice for Paddy Separator bearing overhaul are available for download.',
    timestamp: '1 day ago',
    type: 'invoice',
    read: true,
  },
  {
    id: 'notif-4',
    title: 'Annual Maintenance Contract (AMC) Active',
    description: 'Plant equipment is protected under VPE Comprehensive Gold AMC Contract #VPE-AMC-2026-08.',
    timestamp: '3 days ago',
    type: 'update',
    read: true,
  },
];

const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    rating: 5,
    serviceType: 'Emergency Sortex Optical Calibration',
    engineerName: 'M. Sridhar',
    date: '2026-09-28',
    comments: 'Rapid breakdown response within 90 minutes. Resolved Sortex valve delay before morning harvest milling shift was impacted.',
    customerName: 'Venkat Prasanna',
    companyName: 'Sree Prasanna Agro Mills Ltd',
    industry: 'Rice Mills',
  },
  {
    id: 'rev-2',
    rating: 5,
    serviceType: 'Eccentric Shaft Bearing Overhaul',
    engineerName: 'T. Rama Krishna',
    date: '2026-10-06',
    comments: 'Precision laser alignment performed on separator table. Clean workmanship and genuine SKF spares provided with warranty.',
    customerName: 'K. Satyanarayana',
    companyName: 'Godavari Modern Agro Industries',
    industry: 'Rice Mills',
  },
];

export const CustomerSessionContext = createContext<CustomerSessionContextType | undefined>(undefined);

export const CustomerSessionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [customer, setCustomer] = useState<CustomerProfile>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY_PROFILE);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    return DEFAULT_DEMO_CUSTOMER;
  });

  const [repairRequests, setRepairRequests] = useState<RepairRequest[]>(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY_REQUESTS);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback
    }
    return INITIAL_DEMO_REQUESTS;
  });

  const [serviceReports] = useState<ServiceReport[]>(INITIAL_DEMO_REPORTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [reviews, setReviews] = useState<CustomerReview[]>(INITIAL_REVIEWS);
  const [activeTab, setActiveTab] = useState<string>('overview');

  // Sync profile to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(customer));
    } catch {
      // ignore
    }
  }, [customer]);

  // Sync requests to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY_REQUESTS, JSON.stringify(repairRequests));
    } catch {
      // ignore
    }
  }, [repairRequests]);

  const setIndustry = (industry: IndustryType) => {
    setCustomer((prev) => ({
      ...prev,
      industry,
    }));
  };

  const updateProfile = (partial: Partial<CustomerProfile>) => {
    setCustomer((prev) => ({
      ...prev,
      ...partial,
    }));
  };

  const addRepairRequest = (
    req: Omit<RepairRequest, 'id' | 'createdAt' | 'status'>
  ): RepairRequest => {
    const randomTicketNumber = Math.floor(1000 + Math.random() * 9000);
    const newTicket: RepairRequest = {
      ...req,
      id: `VPE-TKT-2026-${randomTicketNumber}`,
      status: 'submitted',
      createdAt: 'Just now',
      assignedEngineer: {
        name: 'VPE Rapid Dispatch Center',
        phone: '+91 94401 23456',
        badge: 'Dispatch Queued',
        eta: 'Assigning nearest field engineer...',
      },
    };

    setRepairRequests((prev) => [newTicket, ...prev]);

    // Also add a live notification
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: `Repair Request ${newTicket.id} Submitted`,
      description: `Service request for ${newTicket.machineName} (${newTicket.urgency.toUpperCase()} urgency) logged successfully.`,
      timestamp: 'Just now',
      type: 'update',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    return newTicket;
  };

  const updateRepairRequestStatus = (id: string, status: RepairStatus) => {
    setRepairRequests((prev) =>
      prev.map((req) => {
        if (req.id === id) {
          let updatedNotes = req.notes;
          let updatedEta = req.assignedEngineer?.eta;

          if (status === 'assigned') {
            updatedEta = 'Engineer assigned. Departure scheduled.';
            updatedNotes = 'Service van loading required diagnostic kits.';
          } else if (status === 'in_transit') {
            updatedEta = '35 mins (En Route with Service Van)';
            updatedNotes = 'Field team dispatched with genuine spare parts.';
          } else if (status === 'diagnosing') {
            updatedEta = 'On Site — Diagnostic Testing';
            updatedNotes = 'Engineer actively running fault analysis on equipment.';
          } else if (status === 'completed') {
            updatedEta = 'Work Completed';
            updatedNotes = 'Service successfully concluded. Signed off by plant manager.';
          }

          return {
            ...req,
            status,
            notes: updatedNotes,
            assignedEngineer: req.assignedEngineer
              ? {
                  ...req.assignedEngineer,
                  eta: updatedEta || req.assignedEngineer.eta,
                }
              : undefined,
          };
        }
        return req;
      })
    );
  };

  const addReview = (review: Omit<CustomerReview, 'id' | 'date'>) => {
    const newReview: CustomerReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    setReviews((prev) => [newReview, ...prev]);
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const loginDemo = (profile: CustomerProfile) => {
    setCustomer(profile);
  };

  const logout = () => {
    setCustomer(DEFAULT_DEMO_CUSTOMER);
    try {
      sessionStorage.removeItem(STORAGE_KEY_PROFILE);
      sessionStorage.removeItem(STORAGE_KEY_REQUESTS);
    } catch {
      // ignore
    }
  };

  return (
    <CustomerSessionContext.Provider
      value={{
        customer,
        industry: customer.industry,
        repairRequests,
        serviceReports,
        notifications,
        reviews,
        activeTab,
        setActiveTab,
        setIndustry,
        updateProfile,
        addRepairRequest,
        updateRepairRequestStatus,
        addReview,
        markNotificationRead,
        loginDemo,
        logout,
      }}
    >
      {children}
    </CustomerSessionContext.Provider>
  );
};

export { useCustomerSession } from '@/hooks/useCustomerSession';
