import React from "react";
import { Download, Calendar, ArrowUpRight, ArrowDownLeft, Wallet, Check, AlertCircle, X, Receipt, Pocket as PocketIcon, FileBarChart2 } from "lucide-react";
import { jsPDF } from "jspdf";
import { Movement, Pocket, Invoice, AppSettings, ALL_CURRENCIES, CATEGORIES_GASTO } from "../types";
import { getCategoryColor, getCategoryName } from "./HomeView";
import { formatCurrency } from "../utils";

interface ReportViewProps {
  movements: Movement[];
  pockets: Pocket[];
  invoices: Invoice[];
  settings: AppSettings;
  onBack?: () => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  movements,
  pockets,
  invoices,
  settings,
  onBack,
}) => {
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;

  // Month names in Spanish
  const MONTHS_ES = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonthIndex = today.getMonth();
  const currentMonthName = MONTHS_ES[currentMonthIndex];

  // Filter current month movements
  const currentMonthMovements = movements.filter((m) => {
    const mDate = new Date(m.date + "T12:00:00");
    return mDate.getFullYear() === currentYear && mDate.getMonth() === currentMonthIndex;
  });

  // Calculations
  const totalIncome = currentMonthMovements
    .filter((m) => m.type === "ingreso")
    .reduce((sum, m) => sum + m.amount, 0);

  const totalExpense = currentMonthMovements
    .filter((m) => m.type === "gasto")
    .reduce((sum, m) => sum + m.amount, 0);

  const balance = totalIncome - totalExpense;

  // Category summary
  const expensesByCategory: Record<string, number> = {};
  currentMonthMovements
    .filter((m) => m.type === "gasto")
    .forEach((m) => {
      expensesByCategory[m.category] = (expensesByCategory[m.category] || 0) + m.amount;
    });

  const categorySummaryList = Object.entries(expensesByCategory).map(([catId, amount]) => ({
    id: catId,
    name: getCategoryName(catId, "gasto"),
    amount,
  })).sort((a, b) => b.amount - a.amount);

  // Invoices pending / overdue
  const pendingInvoices = invoices.filter((i) => i.status !== "pagada");

  const formatMoney = (value: number) => {
    return formatCurrency(value, currency.symbol, settings.isDiscreetMode);
  };

  // Generate and Download PDF using jsPDF
  const generatePDF = () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    // Color definitions
    const PRIMARY_COLOR = [108, 76, 241]; // #6C4CF1
    const ACCENT_COLOR = [255, 145, 66];  // #FF9142
    const TEXT_MAIN = [29, 21, 51];       // #1D1533
    const TEXT_MUTED = [122, 113, 145];   // #7A7191

    // Header Background Accent Bar
    doc.setFillColor(PRIMARY_COLOR[0], PRIMARY_COLOR[1], PRIMARY_COLOR[2]);
    doc.rect(0, 0, 210, 15, "F");

    // Title Block
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(PRIMARY_COLOR[0], PRIMARY_COLOR[1], PRIMARY_COLOR[2]);
    doc.text("Finanzas+", 14, 30);

    doc.setFont("Helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
    doc.text("SISTEMA DE CONTROL DE GASTOS INTELIGENTES", 14, 35);

    // Date Context
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(TEXT_MAIN[0], TEXT_MAIN[1], TEXT_MAIN[2]);
    doc.text(`INFORME MENSUAL — ${currentMonthName.toUpperCase()} ${currentYear}`, 14, 45);

    // Divider Line
    doc.setDrawColor(237, 231, 252); // #EDE7FC
    doc.setLineWidth(0.5);
    doc.line(14, 48, 196, 48);

    // --- SUMMARY GRID BOXES ---
    // Background for summary
    doc.setFillColor(244, 241, 251); // #F4F1FB lavanda muy claro
    doc.roundedRect(14, 53, 182, 30, 4, 4, "F");

    doc.setFont("Helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
    doc.text("INGRESOS DEL MES", 20, 62);
    doc.text("GASTOS DEL MES", 80, 62);
    doc.text("BALANCE NETO", 140, 62);

    doc.setFontSize(14);
    doc.setFont("Helvetica", "bold");
    doc.setTextColor(63, 207, 142); // Verde Éxito #3FCF8E
    doc.text(formatMoney(totalIncome), 20, 72);

    doc.setTextColor(255, 107, 107); // Rojo Alerta #FF6B6B
    doc.text(formatMoney(totalExpense), 80, 72);

    doc.setTextColor(PRIMARY_COLOR[0], PRIMARY_COLOR[1], PRIMARY_COLOR[2]);
    doc.text(formatMoney(balance), 140, 72);

    let startY = 95;

    // --- TABLE: GASTOS POR CATEGORÍA ---
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(TEXT_MAIN[0], TEXT_MAIN[1], TEXT_MAIN[2]);
    doc.text("GASTOS POR CATEGORÍA", 14, startY);

    doc.setDrawColor(237, 231, 252);
    doc.line(14, startY + 3, 196, startY + 3);

    startY += 10;
    doc.setFontSize(9);
    doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
    doc.text("Categoría", 16, startY);
    doc.text("Monto Total", 140, startY);
    doc.text("Porcentaje", 175, startY);

    doc.line(14, startY + 2, 196, startY + 2);

    startY += 6;
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(TEXT_MAIN[0], TEXT_MAIN[1], TEXT_MAIN[2]);

    if (categorySummaryList.length === 0) {
      doc.text("No se registraron gastos en este mes.", 16, startY);
      startY += 10;
    } else {
      categorySummaryList.forEach((cat) => {
        const pct = totalExpense > 0 ? (cat.amount / totalExpense) * 100 : 0;
        doc.text(cat.name, 16, startY);
        doc.text(formatMoney(cat.amount), 140, startY);
        doc.text(`${pct.toFixed(1)}%`, 175, startY);
        doc.line(14, startY + 2, 196, startY + 2);
        startY += 8;
      });
    }

    startY += 5;

    // --- SECTION: BOLSILLOS DE AHORRO ---
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(TEXT_MAIN[0], TEXT_MAIN[1], TEXT_MAIN[2]);
    doc.text("ESTADO DE BOLSILLOS Y METAS", 14, startY);
    doc.line(14, startY + 3, 196, startY + 3);

    startY += 10;
    doc.setFontSize(9);
    doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
    doc.text("Bolsillo", 16, startY);
    doc.text("Ahorrado", 100, startY);
    doc.text("Meta", 140, startY);
    doc.text("Progreso", 175, startY);

    doc.line(14, startY + 2, 196, startY + 2);

    startY += 6;
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(TEXT_MAIN[0], TEXT_MAIN[1], TEXT_MAIN[2]);

    if (pockets.length === 0) {
      doc.text("No tienes bolsillos de ahorro creados.", 16, startY);
      startY += 10;
    } else {
      pockets.forEach((p) => {
        const pct = p.targetAmount > 0 ? (p.savedAmount / p.targetAmount) * 100 : 0;
        doc.text(p.name, 16, startY);
        doc.text(formatMoney(p.savedAmount), 100, startY);
        doc.text(formatMoney(p.targetAmount), 140, startY);
        doc.text(`${pct.toFixed(0)}%`, 175, startY);
        doc.line(14, startY + 2, 196, startY + 2);
        startY += 8;
      });
    }

    startY += 5;

    // --- SECTION: FACTURAS PENDIENTES ---
    doc.setFont("Helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(TEXT_MAIN[0], TEXT_MAIN[1], TEXT_MAIN[2]);
    doc.text("FACTURAS PENDIENTES Y VENCIDAS", 14, startY);
    doc.line(14, startY + 3, 196, startY + 3);

    startY += 10;
    doc.setFontSize(9);
    doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
    doc.text("Servicio", 16, startY);
    doc.text("Vencimiento", 100, startY);
    doc.text("Monto", 140, startY);
    doc.text("Estado", 175, startY);

    doc.line(14, startY + 2, 196, startY + 2);

    startY += 6;
    doc.setFont("Helvetica", "normal");
    doc.setTextColor(TEXT_MAIN[0], TEXT_MAIN[1], TEXT_MAIN[2]);

    if (pendingInvoices.length === 0) {
      doc.text("¡Felicidades! No tienes facturas pendientes.", 16, startY);
      startY += 10;
    } else {
      pendingInvoices.forEach((inv) => {
        doc.text(inv.name, 16, startY);
        doc.text(inv.dueDate, 100, startY);
        doc.text(formatMoney(inv.amount), 140, startY);
        doc.text(inv.status.toUpperCase(), 175, startY);
        doc.line(14, startY + 2, 196, startY + 2);
        startY += 8;
      });
    }

    // Footer
    const pageHeight = doc.internal.pageSize.height;
    doc.setFont("Helvetica", "oblique");
    doc.setFontSize(8);
    doc.setTextColor(TEXT_MUTED[0], TEXT_MUTED[1], TEXT_MUTED[2]);
    doc.text(
      `Generado el ${today.toLocaleDateString("es-MX")} por Finanzas+ — Tu app de control financiero personal.`,
      14,
      pageHeight - 10
    );

    // Save the PDF locally
    doc.save(`Finanzas_Plus_Reporte_${currentMonthName}_${currentYear}.pdf`);
  };

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="report-view-container">
      {/* Header */}
      <div className="flex items-center justify-between" id="report-header">
        <div className="flex items-center space-x-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1 text-slate-400 hover:text-slate-600 transition"
              id="report-back"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <div className="flex flex-col font-plus">
            <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus">Informe Mensual</h2>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1 font-medium">Resumen estructurado de tus movimientos</span>
          </div>
        </div>

        {/* Download Button */}
        <button
          onClick={generatePDF}
          className="grad-accent hover:opacity-95 text-white p-3 rounded-2xl flex items-center justify-center shadow-app active:scale-95"
          title="Descargar Reporte PDF"
          id="btn-download-pdf"
        >
          <Download className="w-5 h-5 stroke-[2.5px]" />
        </button>
      </div>

      {/* 3 Summary cards in grid */}
      <div className="grid grid-cols-3 gap-3 font-plus" id="report-summary-grid">
        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-4 flex flex-col space-y-1 shadow-app">
          <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase">Ingresos</span>
          <span className="text-sm font-extrabold text-[#3FCF8E] font-plus leading-none truncate tabular">
            {formatMoney(totalIncome)}
          </span>
        </div>

        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-4 flex flex-col space-y-1 shadow-app">
          <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase">Gastos</span>
          <span className="text-sm font-extrabold text-[#FF6B6B] font-plus leading-none truncate tabular">
            {formatMoney(totalExpense)}
          </span>
        </div>

        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-4 flex flex-col space-y-1 shadow-app">
          <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase">Balance</span>
          <span className="text-sm font-extrabold text-[#6C4CF1] font-plus leading-none truncate tabular">
            {formatMoney(balance)}
          </span>
        </div>
      </div>

      {/* Date banner */}
      <div className="bg-[#EDE7FC] text-[#6C4CF1] rounded-2xl p-4 flex items-center justify-between" id="report-date-banner">
        <div className="flex items-center space-x-2.5">
          <Calendar className="w-5 h-5" />
          <span className="text-xs font-bold uppercase tracking-wide font-plus">
            {currentMonthName} {currentYear}
          </span>
        </div>
        <span className="text-[10px] font-extrabold bg-white dark:bg-[#1E182D]/60 px-2.5 py-1 rounded-full font-plus tabular">
          {currentMonthMovements.length} Movimientos
        </span>
      </div>

      {/* Section: Category breakdown */}
      <div className="flex flex-col space-y-3" id="report-category-breakdown-section">
        <h3 className="font-plus font-bold text-sm text-[#1D1533] dark:text-white">Desglose de Categorías</h3>
        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-app overflow-hidden" id="report-categories-table">
          {categorySummaryList.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4 font-medium">No hay gastos en este mes.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {categorySummaryList.map((cat) => {
                const pct = totalExpense > 0 ? (cat.amount / totalExpense) * 100 : 0;
                return (
                  <div key={cat.id} className="py-3 flex justify-between items-center first:pt-0 last:pb-0 font-plus">
                    <div className="flex items-center space-x-2.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: getCategoryColor(cat.id, "gasto") }} />
                      <span className="text-xs font-bold text-[#1D1533] dark:text-white">{cat.name}</span>
                    </div>
                    <div className="flex items-center space-x-3 font-plus">
                      <span className="text-xs font-bold text-[#7A7191] dark:text-[#A89FBF] font-plus tabular">{pct.toFixed(0)}%</span>
                      <span className="text-xs font-black text-[#1D1533] dark:text-white font-plus tabular">{formatMoney(cat.amount)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Section: Pockets progression */}
      <div className="flex flex-col space-y-3" id="report-pockets-section">
        <h3 className="font-plus font-bold text-sm text-[#1D1533] dark:text-white">Estado de Bolsillos</h3>
        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-app overflow-hidden" id="report-pockets-list">
          {pockets.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4 font-medium">No hay bolsillos registrados.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {pockets.map((p) => {
                const pct = p.targetAmount > 0 ? (p.savedAmount / p.targetAmount) * 100 : 0;
                return (
                  <div key={p.id} className="py-3 flex justify-between items-center first:pt-0 last:pb-0 font-plus">
                    <span className="text-xs font-bold text-[#1D1533] dark:text-white truncate max-w-[140px]">{p.name}</span>
                    <div className="flex items-center space-x-3 shrink-0">
                      <span className="text-[10px] text-[#6C4CF1] font-extrabold bg-[#EDE7FC] px-2 py-0.5 rounded-full font-plus tabular">
                        {pct.toFixed(0)}%
                      </span>
                      <span className="text-xs font-bold text-[#7A7191] dark:text-[#A89FBF] font-plus tabular">
                        {formatMoney(p.savedAmount)} / {formatMoney(p.targetAmount)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Section: Pending bills */}
      <div className="flex flex-col space-y-3" id="report-pending-bills-section">
        <h3 className="font-plus font-bold text-sm text-[#1D1533] dark:text-white">Facturas Pendientes</h3>
        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-app overflow-hidden" id="report-pending-bills-list">
          {pendingInvoices.length === 0 ? (
            <p className="text-xs text-emerald-500 font-bold text-center py-4 flex items-center justify-center space-x-1.5">
              <Check className="w-4 h-4" />
              <span>¡No tienes facturas pendientes!</span>
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingInvoices.map((inv) => (
                <div key={inv.id} className="py-3 flex justify-between items-center first:pt-0 last:pb-0 font-plus">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-[#1D1533] dark:text-white">{inv.name}</span>
                    <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] mt-0.5">Vence: {inv.dueDate}</span>
                  </div>
                  <span className="text-xs font-black text-[#FF9142] font-plus tabular shrink-0">
                    {formatMoney(inv.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Floating Call to Action */}
      <button
        onClick={generatePDF}
        className="w-full py-4 grad-primary hover:opacity-95 text-white font-extrabold text-sm rounded-2xl flex items-center justify-center space-x-2 shadow-app active:scale-99"
        id="btn-bottom-pdf"
      >
        <Download className="w-4 h-4 stroke-[3px]" />
        <span>Descargar Informe en PDF</span>
      </button>
    </div>
  );
};
