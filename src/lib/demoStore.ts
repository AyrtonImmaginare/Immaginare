"use client";

import { AttendanceLog, Advance, Employee, Payment, Request, WorkInvitation, CalendarEvent } from "./demoData";
import { CompanyConfig } from "./companyConfig";

function key(companyId: string, name: string) {
  return `pracownicy_${name}_${companyId}`;
}

export function getCalendarEvents(companyId: string): CalendarEvent[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key(companyId, "calendar_events"));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as CalendarEvent[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function setCalendarEvents(companyId: string, events: CalendarEvent[]) {
  window.localStorage.setItem(key(companyId, "calendar_events"), JSON.stringify(events));
}

export function addCalendarEvent(companyId: string, event: CalendarEvent) {
  const events = getCalendarEvents(companyId);
  const next = [...events, event];
  setCalendarEvents(companyId, next);
  return next;
}

export function deleteCalendarEvent(companyId: string, eventId: string) {
  const events = getCalendarEvents(companyId);
  const next = events.filter((e) => e.id !== eventId);
  setCalendarEvents(companyId, next);
  return next;
}

export function getWorkInvitations(companyId: string): WorkInvitation[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key(companyId, "work_invitations"));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as WorkInvitation[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function setWorkInvitations(companyId: string, invitations: WorkInvitation[]) {
  window.localStorage.setItem(key(companyId, "work_invitations"), JSON.stringify(invitations));
}

export function getRequests(companyId: string): Request[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key(companyId, "requests"));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Request[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function setRequests(companyId: string, requests: Request[]) {
  window.localStorage.setItem(key(companyId, "requests"), JSON.stringify(requests));
}

export function getExtraAttendanceLogs(companyId: string): AttendanceLog[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key(companyId, "extra_logs"));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as AttendanceLog[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function addExtraAttendanceLog(companyId: string, log: AttendanceLog) {
  const existing = getExtraAttendanceLogs(companyId);
  const next = [log, ...existing].slice(0, 2000);
  window.localStorage.setItem(key(companyId, "extra_logs"), JSON.stringify(next));
  return next;
}

export function clearExtraAttendanceLogs(companyId: string) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key(companyId, "extra_logs"));
}

export function getAdvances(companyId: string): Advance[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key(companyId, "advances"));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Advance[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function setAdvances(companyId: string, advances: Advance[]) {
  window.localStorage.setItem(key(companyId, "advances"), JSON.stringify(advances));
}

export function getPayments(companyId: string): Payment[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key(companyId, "payments"));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Payment[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function setPayments(companyId: string, payments: Payment[]) {
  window.localStorage.setItem(key(companyId, "payments"), JSON.stringify(payments));
}

export function getExtraEmployees(companyId: string): Employee[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key(companyId, "employees"));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Employee[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function setExtraEmployees(companyId: string, employees: Employee[]) {
  window.localStorage.setItem(key(companyId, "employees"), JSON.stringify(employees));
}

export function addEmployee(companyId: string, employee: Omit<Employee, "id" | "companyId">) {
  const existing = getExtraEmployees(companyId);
  const takenNumbers = new Set<number>(existing.map((e) => e.number));
  const nextNumber = takenNumbers.has(employee.number)
    ? Math.max(0, ...takenNumbers) + 1
    : employee.number;
  const next: Employee = {
    ...employee,
    number: nextNumber,
    id: `${companyId}-emp-${nextNumber}`,
    companyId,
  };
  const merged = [next, ...existing].slice(0, 500);
  setExtraEmployees(companyId, merged);
  return merged;
}

export function getAllEmployees(companyId: string) {
  const extra = getExtraEmployees(companyId);
  return extra.sort((a, b) => a.number - b.number);
}

export function updateLocalEmployee(companyId: string, id: string, patch: Partial<Employee>) {
  const list = getExtraEmployees(companyId);
  const next = list.map((e) => (e.id === id ? { ...e, ...patch, id: e.id, companyId: e.companyId } : e));
  setExtraEmployees(companyId, next);
  return next.sort((a, b) => a.number - b.number);
}

export function deleteLocalEmployee(companyId: string, id: string) {
  const list = getExtraEmployees(companyId);
  const next = list.filter((e) => e.id !== id);
  setExtraEmployees(companyId, next);
  return next.sort((a, b) => a.number - b.number);
}

export type AbsenceNotice = "aviso" | "no_aviso";

type AbsenceRecord = {
  employeeId: string;
  date: string;
  status: AbsenceNotice;
};

export function getAbsenceRecords(companyId: string): AbsenceRecord[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(key(companyId, "absences"));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as AbsenceRecord[];
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

export function setAbsenceStatus(
  companyId: string,
  employeeId: string,
  date: string,
  status: AbsenceNotice,
) {
  const existing = getAbsenceRecords(companyId);
  const filtered = existing.filter((r) => !(r.employeeId === employeeId && r.date === date));
  const next = [{ employeeId, date, status }, ...filtered].slice(0, 10000);
  window.localStorage.setItem(key(companyId, "absences"), JSON.stringify(next));
  return next;
}

export function getAbsenceStatus(companyId: string, employeeId: string, date: string) {
  const existing = getAbsenceRecords(companyId);
  return existing.find((r) => r.employeeId === employeeId && r.date === date)?.status ?? null;
}

export function getCompanyConfig(companyId: string): CompanyConfig | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(key(companyId, "company_config"));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CompanyConfig;
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setCompanyConfig(companyId: string, config: CompanyConfig | null) {
  if (typeof window === "undefined") return;
  if (!config) {
    window.localStorage.removeItem(key(companyId, "company_config"));
    return;
  }
  window.localStorage.setItem(key(companyId, "company_config"), JSON.stringify(config));
}
