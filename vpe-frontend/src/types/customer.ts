/**
 * Type Definitions for Customer Portal and Industry-Based Service Management
 * Venkata Prasanna Enterprises (VPE)
 */

export type IndustryType =
  | 'Rice Mills'
  | 'Textile & Cloth Industries'
  | 'Cashew Processing'
  | 'General Manufacturing';

export const INDUSTRY_OPTIONS: readonly IndustryType[] = [
  'Rice Mills',
  'Textile & Cloth Industries',
  'Cashew Processing',
  'General Manufacturing',
] as const;

export interface CustomerProfile {
  companyName: string;
  industry: IndustryType;
  location: string;
  gstin?: string;
  contactPerson: string;
  mobile: string;
  email: string;
}

export type MachineStatus = 'operational' | 'warning' | 'critical' | 'maintenance';

export interface MachineItem {
  id: string;
  name: string;
  category: string;
  model: string;
  serialNo: string;
  status: MachineStatus;
  healthScore: number; // 0 - 100
  operatingHours: number;
  lastServiceDate: string;
  nextMaintenanceDue: string;
  specifications?: string;
}

export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';

export type RepairStatus =
  | 'submitted'
  | 'assigned'
  | 'in_transit'
  | 'diagnosing'
  | 'completed';

export interface RepairRequest {
  id: string;
  machineId?: string;
  machineName: string;
  machineCategory: string;
  urgency: UrgencyLevel;
  malfunctionType: string;
  problemDescription: string;
  preferredDate: string;
  preferredShift: 'Morning (08:00 - 13:00)' | 'Afternoon (13:00 - 18:00)' | 'Emergency 24x7';
  status: RepairStatus;
  createdAt: string;
  photoCount?: number;
  assignedEngineer?: {
    name: string;
    phone: string;
    badge: string;
    eta: string;
  };
  notes?: string;
}

export interface MaintenanceSchedule {
  id: string;
  machineName: string;
  category: string;
  taskName: string;
  frequency: 'Monthly' | 'Quarterly' | 'Bi-Annual' | 'Pre-Season Overhaul';
  dueDate: string;
  status: 'due_soon' | 'scheduled' | 'completed';
  checklist: string[];
}

export interface ServiceReport {
  id: string;
  ticketId: string;
  date: string;
  machineName: string;
  industry: IndustryType;
  engineerName: string;
  workDone: string[];
  partsReplaced: string[];
  laborHours: number;
  totalAmount: number;
  gstin: string;
  paymentStatus: 'Paid' | 'Under Review';
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'alert' | 'update' | 'invoice' | 'reminder';
  read: boolean;
}

export interface CustomerReview {
  id: string;
  rating: number; // 1-5
  serviceType: string;
  engineerName: string;
  date: string;
  comments: string;
  customerName: string;
  companyName: string;
  industry: IndustryType;
}

export interface IndustryDataConfig {
  id: string;
  industry: IndustryType;
  badge: string;
  overview: string;
  tagline: string;
  machines: MachineItem[];
  commonFaults: {
    symptom: string;
    machineName: string;
    severity: UrgencyLevel;
    probableCauses: string[];
    safeMitigation: string[];
    recommendedVpeAction: string;
  }[];
  maintenanceSchedules: MaintenanceSchedule[];
  analytics: {
    monthlyDowntimeHours: { month: string; hours: number }[];
    costBreakdown: { category: string; amount: number; percentage: number }[];
    uptimePercentage: number;
    mttrHours: number;
    activeContracts: number;
  };
}
