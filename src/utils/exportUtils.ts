"use client";

import { toast } from "sonner";

/**
 * Excel reads a long run of digits as a number: 917757872473 shows as
 * 9.18E+11, and a leading zero vanishes. Phone numbers and ids are exactly
 * that, so such cells are marked as text in both spreadsheet formats below.
 */
const LONG_DIGITS = /^\+\d{6,}$|^\d{12,}$|^0\d+$/;

const isLongDigits = (text: string) => LONG_DIGITS.test(text);

/** Numbers and a lone dash are safe even though they can start with + or -. */
const PLAIN_NUMBER = /^[+-]?\d+(\.\d+)?$/;

/**
 * One CSV cell. Long digits get Excel's own text form ="…". Other text that
 * starts with = + - @ would run as a formula when the file is opened — a
 * contact's WhatsApp name is enough to do that — so it is prefixed with '.
 */
const csvCell = (value: unknown) => {
  let text = value == null ? "" : String(value);
  if (isLongDigits(text)) return `"=""${text}"""`;
  if (text !== "-" && !PLAIN_NUMBER.test(text) && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

/** Every value goes into generated HTML; a contact name must never become markup. */
const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** A cell of the Excel (HTML table) export; long digits carry Excel's text format. */
const excelCell = (value: unknown) => {
  const text = value == null ? "" : String(value);
  const asText = isLongDigits(text) ? ` style="mso-number-format:'\\@'"` : "";
  return `<td${asText}>${escapeHtml(text)}</td>`;
};

/**
 * Export data to CSV format
 */
export const exportToCSV = (headers: string[], data: string[][], filename: string) => {
  try {
    const csvContent = [
      headers.map(csvCell).join(","),
      ...data.map((row) => row.map(csvCell).join(",")),
    ].join("\r\n");

    // A byte-order mark so Excel reads UTF-8 — ₹ and Hindi or Marathi names —
    // instead of garbled characters.
    const blob = new Blob(["﻿" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("CSV exported successfully");
  } catch (error) {
    console.error("CSV Export Error:", error);
    toast.error("Failed to export CSV");
  }
};

/**
 * Export data to Excel format (HTML table method)
 */
export const exportToExcel = (headers: string[], data: string[][], filename: string, title: string) => {
  try {
    const tableHtml = `
      <html>
        <head>
          <meta charset="UTF-8">
          <style>
            table { border-collapse: collapse; width: 100%; }
            th, td { border: 1px solid #000; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
          </style>
        </head>
        <body>
          <h2>${escapeHtml(title)}</h2>
          <table>
            <thead>
              <tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
            </thead>
            <tbody>
              ${data
                .map(
                  (row) => `
                <tr>${row.map(excelCell).join("")}</tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </body>
      </html>
    `;

    const blob = new Blob([tableHtml], { type: "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${filename}_${new Date().getTime()}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Excel exported successfully");
  } catch (error) {
    console.error("Excel Export Error:", error);
    toast.error("Failed to export Excel");
  }
};

/**
 * Export data to Print format.
 *
 * The window shares the app's origin, so every value is escaped: a contact
 * whose WhatsApp name is HTML would otherwise run script in the app.
 */
export const exportToPrint = (headers: string[], data: string[][], title: string, metaDescription: string) => {
  try {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Pop-up blocked. Please allow pop-ups to print.");
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>${escapeHtml(title)}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; color: #333; padding: 20px; }
            h1 { color: #111; margin-bottom: 5px; }
            .meta { color: #666; font-size: 14px; margin-bottom: 25px; border-bottom: 2px solid #eee; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #e2e8f0; padding: 12px 10px; text-align: left; font-size: 13px; }
            th { background-color: #f8fafc; font-weight: 600; text-transform: uppercase; letter-spacing: 0.025em; color: #475569; }
            tr:nth-child(even) { background-color: #fbfcfe; }
            @media print {
              @page { margin: 1cm; }
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <h1>${escapeHtml(title)}</h1>
          <div class="meta">${escapeHtml(metaDescription)} - Exported on ${escapeHtml(new Date().toLocaleString())}</div>
          <table>
            <thead>
              <tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join("")}</tr>
            </thead>
            <tbody>
              ${data
                .map(
                  (row) => `
                <tr>${row.map((d) => `<td>${escapeHtml(d)}</td>`).join("")}</tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  } catch (error) {
    console.error("Print Error:", error);
    toast.error("Failed to open print window");
  }
};
