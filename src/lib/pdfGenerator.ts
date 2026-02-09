import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatCurrency, formatDate, formatTime } from "./calc";

// Types needed for reports
interface CompanyInfo {
  name: string;
  address?: string;
  city?: string;
  currency: string;
}

interface AttendanceSessionRow {
  employeeName: string;
  date: string;
  inTime: string;
  outTime: string;
  hours: number;
}

interface EmployeeRow {
  number: number;
  name: string;
  position: string;
  housing: string;
  isDriver: boolean;
  hourlyRate: number;
}

interface PayrollRow {
  employeeName: string;
  employeeNumber: number;
  gross: number;
  deductions: number;
  advances: number;
  net: number;
  note?: string;
}

const PRIMARY_COLOR = [16, 185, 129]; // Emerald 500
const SECONDARY_COLOR = [240, 253, 244]; // Emerald 50
const TEXT_COLOR = [24, 24, 27]; // Zinc 900
const GRAY_COLOR = [113, 113, 122]; // Zinc 500

const formatHeader = (doc: jsPDF, company: CompanyInfo, title: string, subtitle?: string) => {
  const pageWidth = doc.internal.pageSize.width;
  
  // Company Name
  doc.setFontSize(18);
  doc.setTextColor(PRIMARY_COLOR[0], PRIMARY_COLOR[1], PRIMARY_COLOR[2]);
  doc.text(company.name, 14, 20);

  // Report Title
  doc.setFontSize(14);
  doc.setTextColor(TEXT_COLOR[0], TEXT_COLOR[1], TEXT_COLOR[2]);
  doc.text(title, 14, 30);

  // Subtitle / Date Range
  if (subtitle) {
    doc.setFontSize(10);
    doc.setTextColor(GRAY_COLOR[0], GRAY_COLOR[1], GRAY_COLOR[2]);
    doc.text(subtitle, 14, 38);
  }

  // Generation Date
  doc.setFontSize(8);
  doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth - 14, 20, { align: "right" });
  
  // Line separator
  doc.setDrawColor(228, 228, 231); // Zinc 200
  doc.line(14, 45, pageWidth - 14, 45);
};

export const generateAttendancePDF = (
  company: CompanyInfo,
  rows: AttendanceSessionRow[],
  from: string,
  to: string
) => {
  const doc = new jsPDF();
  const title = "Reporte de Asistencia";
  const subtitle = `Periodo: ${from || "Inicio"} - ${to || "Presente"}`;

  formatHeader(doc, company, title, subtitle);

  const tableRows = rows.map(r => [
    r.employeeName,
    r.date,
    r.inTime.slice(11, 16),
    r.outTime.slice(11, 16),
    `${r.hours.toFixed(2)}h`
  ]);

  autoTable(doc, {
    startY: 50,
    head: [["Nombre completo", "Fecha", "Entrada", "Salida", "Total"]],
    body: tableRows,
    headStyles: {
      fillColor: PRIMARY_COLOR as [number, number, number],
      textColor: 255,
      fontStyle: 'bold'
    },
    footStyles: {
      fillColor: [240, 240, 240],
      textColor: TEXT_COLOR as [number, number, number],
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: SECONDARY_COLOR as [number, number, number]
    },
    styles: { fontSize: 10 }
  });

  doc.save(`asistencia_${company.name.replace(/\s+/g, '_')}_${from}_${to}.pdf`);
};

export const generateEmployeesPDF = (
  company: CompanyInfo,
  rows: EmployeeRow[]
) => {
  const doc = new jsPDF();
  formatHeader(doc, company, "Lista de Empleados", `Total: ${rows.length} empleados`);

  const tableRows = rows.map(r => [
    r.number,
    r.name,
    r.position,
    formatCurrency(r.hourlyRate, company.currency),
    r.housing || "—",
    r.isDriver ? "Sí" : "No"
  ]);

  autoTable(doc, {
    startY: 50,
    head: [["#", "Nombre", "Cargo", "Tarifa/h", "Alojamiento", "Conductor"]],
    body: tableRows,
    headStyles: {
      fillColor: PRIMARY_COLOR as [number, number, number],
      textColor: 255,
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: SECONDARY_COLOR as [number, number, number]
    },
    styles: { fontSize: 9 }
  });

  doc.save(`empleados_${company.name.replace(/\s+/g, '_')}.pdf`);
};

export const generatePayrollPDF = (
  company: CompanyInfo,
  rows: PayrollRow[],
  period: string
) => {
  const doc = new jsPDF();
  formatHeader(doc, company, "Reporte de Nómina", `Periodo: ${period}`);

  const tableRows = rows.map(r => [
    r.employeeNumber,
    r.employeeName,
    formatCurrency(r.gross, company.currency),
    formatCurrency(r.deductions, company.currency),
    formatCurrency(r.advances, company.currency),
    formatCurrency(r.net, company.currency),
    r.note || ""
  ]);

  // Calculate totals
  const totalGross = rows.reduce((acc, r) => acc + r.gross, 0);
  const totalNet = rows.reduce((acc, r) => acc + r.net, 0);

  autoTable(doc, {
    startY: 50,
    head: [["#", "Empleado", "Bruto", "Deducciones", "Adelantos", "Neto a Pagar", "Nota"]],
    body: tableRows,
    foot: [[
      "", 
      "TOTALES", 
      formatCurrency(totalGross, company.currency),
      "",
      "",
      formatCurrency(totalNet, company.currency),
      ""
    ]],
    headStyles: {
      fillColor: PRIMARY_COLOR as [number, number, number],
      textColor: 255,
      fontStyle: 'bold'
    },
    footStyles: {
      fillColor: [240, 240, 240],
      textColor: TEXT_COLOR as [number, number, number],
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: SECONDARY_COLOR as [number, number, number]
    },
    styles: { fontSize: 9 }
  });

  doc.save(`nomina_${company.name.replace(/\s+/g, '_')}_${period}.pdf`);
};
