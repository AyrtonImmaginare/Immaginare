export type Company = {
  id: string;
  name: string;
  currency: string;
  city?: string | null;
};

export type Employee = {
  id: string;
  companyId: string;
  number: number;
  name: string;
  position: string;
  housing?: string | null;
  isDriver: boolean;
  hourlyRate?: number;
  housingDeduction?: number;
  startDate?: string | null;
};

export type AttendanceLog = {
  id: string;
  companyId: string;
  employeeId: string;
  type: "IN" | "OUT";
  ts: string;
  source: "qr" | "admin";
  videoPath?: string;
};

export type Advance = {
  id: string;
  companyId: string;
  employeeId: string;
  amount: number;
  ts: string;
  note?: string;
};

export type PaymentDeduction = {
  label: string;
  amount: number;
};

export type Payment = {
  id: string;
  companyId: string;
  employeeId: string;
  amount: number;
  ts: string;
  note?: string;
  deductions?: PaymentDeduction[];
};

export type Request = {
  id: string;
  companyId: string;
  employeeId: string;
  type: "vacation" | "sick" | "personal" | "other";
  startDate: string;
  endDate: string;
  reason?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
};

export type WorkInvitation = {
  id: string;
  companyId: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  message?: string;
  status: "pending" | "accepted" | "rejected";
  createdAt: string;
};

export type CalendarEventType = "work_day" | "rest_day" | "holiday" | "extra_work" | "note";

export type CalendarEvent = {
  id: string;
  companyId: string;
  date: string; // YYYY-MM-DD
  type: CalendarEventType;
  title: string;
  description?: string;
};

export const COMPANIES: Company[] = [];
export const EMPLOYEES: Employee[] = [];

export function buildDemoAttendanceLogs(companyId?: string): AttendanceLog[] {
  void companyId;
  return [];
}

export function buildDemoAdvances(companyId?: string): Advance[] {
  void companyId;
  return [];
}

export function findCompany(companyId?: string): Company | null {
  void companyId;
  return null;
}

export function findEmployee(employeeId?: string): Employee | null {
  void employeeId;
  return null;
}
