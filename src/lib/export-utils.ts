// Frontend-only export helpers — CSV, Excel (.xls) and print-to-PDF.
// Nothing here touches a server: documents are composed in the browser and
// handed to the user through a Blob download or the browser's print dialog.
import { brandStore, type BrandConfig } from "@/lib/brand-config";

const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCsv(filename: string, columns: string[], rows: (string | number)[][]) {
  const q = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [columns.map(q).join(","), ...rows.map((r) => r.map(q).join(","))].join("\n");
  download(new Blob([csv], { type: "text/csv;charset=utf-8" }), `${filename}.csv`);
}

/** Excel-compatible spreadsheet (SpreadsheetML-free HTML table — opens natively in Excel). */
export function exportExcel(
  filename: string,
  sheetName: string,
  columns: string[],
  rows: (string | number)[][],
  meta: { label: string; value: string }[] = [],
) {
  const brand = brandStore.get();
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head><meta charset="utf-8" />
<!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet>
<x:Name>${esc(sheetName).slice(0, 28)}</x:Name>
<x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions>
</x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->
<style>
 table { border-collapse: collapse; font-family: Calibri, Arial, sans-serif; font-size: 11pt; }
 th { background: #0f766e; color: #ffffff; font-weight: bold; border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; }
 td { border: 1px solid #e2e8f0; padding: 5px 10px; }
 .title { font-size: 16pt; font-weight: bold; }
 .muted { color: #64748b; }
</style></head><body>
<table>
 <tr><td class="title" colspan="${columns.length}">${esc(brand.name)}</td></tr>
 <tr><td colspan="${columns.length}">${esc(sheetName)}</td></tr>
 <tr><td class="muted" colspan="${columns.length}">Generated ${new Date().toLocaleString("en-IN")}</td></tr>
 ${meta.map((m) => `<tr><td>${esc(m.label)}</td><td colspan="${columns.length - 1}">${esc(m.value)}</td></tr>`).join("")}
 <tr>${columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>
 ${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}
</table></body></html>`;
  download(new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8" }), `${filename}.xls`);
}

const pageStyles = (brand: BrandConfig) => `
  @page { size: A4; margin: 14mm 12mm 16mm; }
  * { box-sizing: border-box; }
  body { font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; color: #0f172a; margin: 0; font-size: 11px; }
  .sheet { padding: 0; }
  header.doc { display: flex; align-items: flex-start; justify-content: space-between;
    border-bottom: 3px solid ${brand.accent}; padding-bottom: 14px; margin-bottom: 18px; gap: 24px; }
  .brand { display: flex; gap: 12px; align-items: center; }
  .brand img { height: 44px; width: auto; object-fit: contain; }
  .mark { height: 44px; width: 44px; border-radius: 10px; background: ${brand.accent}; color: #fff;
    display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 17px; letter-spacing: .5px; }
  .brand h1 { font-size: 15px; margin: 0; letter-spacing: .2px; }
  .brand p { margin: 2px 0 0; font-size: 10px; color: #64748b; max-width: 330px; }
  .docmeta { text-align: right; font-size: 10px; color: #64748b; line-height: 1.5; }
  .docmeta strong { display: block; font-size: 15px; color: #0f172a; letter-spacing: .3px; }
  .kpis { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
  .kpi { flex: 1 1 130px; border: 1px solid #e2e8f0; border-left: 3px solid ${brand.accent};
    border-radius: 6px; padding: 8px 10px; background: #f8fafc; }
  .kpi span { display: block; font-size: 9px; text-transform: uppercase; letter-spacing: .7px; color: #64748b; }
  .kpi b { font-size: 14px; }
  .filters { font-size: 10px; color: #475569; margin-bottom: 12px; }
  .filters b { color: #0f172a; }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  th { background: ${brand.accent}; color: #fff; text-align: left; padding: 7px 8px;
    font-size: 9.5px; text-transform: uppercase; letter-spacing: .5px; }
  td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0; font-size: 10px; vertical-align: top; }
  tbody tr:nth-child(even) td { background: #f8fafc; }
  tr { page-break-inside: avoid; }
  footer.doc { margin-top: 18px; border-top: 1px solid #e2e8f0; padding-top: 8px;
    font-size: 9px; color: #94a3b8; display: flex; justify-content: space-between; gap: 16px; }
  .body-copy { font-size: 11.5px; line-height: 1.75; white-space: pre-wrap; }
  .body-copy h2 { font-size: 13px; margin: 18px 0 6px; }
  .sig { margin-top: 46px; display: flex; justify-content: space-between; gap: 40px; }
  .sig div { flex: 1; }
  .sig .line { border-top: 1px solid #94a3b8; margin-bottom: 5px; padding-top: 6px; }
  .stamp { display: inline-block; border: 1.5px solid ${brand.accent}; color: ${brand.accent};
    border-radius: 5px; padding: 3px 9px; font-size: 9.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .8px; }
`;

function brandHeader(brand: BrandConfig, title: string, subtitle?: string) {
  const logo = brand.logo
    ? `<img src="${esc(brand.logo)}" alt="${esc(brand.name)} logo" />`
    : `<div class="mark">${esc(brand.name.slice(0, 2).toUpperCase())}</div>`;
  return `<header class="doc">
    <div class="brand">${logo}
      <div><h1>${esc(brand.name)}</h1><p>${esc(brand.address)}</p>
      <p>${esc(brand.email)} · ${esc(brand.phone)} · ${esc(brand.website)}</p></div>
    </div>
    <div class="docmeta"><strong>${esc(title)}</strong>
      ${subtitle ? `<div>${esc(subtitle)}</div>` : ""}
      <div>Generated ${new Date().toLocaleString("en-IN")}</div>
    </div>
  </header>`;
}

function brandFooter(brand: BrandConfig, note?: string) {
  return `<footer class="doc"><span>${esc(note ?? brand.footer)}</span><span>${esc(brand.name)}</span></footer>`;
}

function printDocument(html: string, brand: BrandConfig, title: string) {
  const w = window.open("", "_blank", "width=1024,height=768");
  if (!w) return false;
  w.document.write(`<!doctype html><html><head><meta charset="utf-8" /><title>${esc(title)}</title>
    <style>${pageStyles(brand)}</style></head><body><div class="sheet">${html}</div>
    <script>window.onload = function () { setTimeout(function () { window.focus(); window.print(); }, 250); };<\/script>
    </body></html>`);
  w.document.close();
  return true;
}

/** Enterprise-styled tabular report opened in the print dialog (Save as PDF). */
export function exportReportPdf(opts: {
  title: string;
  subtitle?: string;
  filters?: { label: string; value: string }[];
  summary?: { label: string; value: string }[];
  columns: string[];
  rows: (string | number)[][];
}) {
  const brand = brandStore.get();
  const body = `
    ${brandHeader(brand, opts.title, opts.subtitle)}
    ${opts.filters?.length ? `<div class="filters">${opts.filters.map((f) => `<b>${esc(f.label)}:</b> ${esc(f.value)}`).join(" &nbsp;•&nbsp; ")}</div>` : ""}
    ${opts.summary?.length ? `<div class="kpis">${opts.summary.map((s) => `<div class="kpi"><span>${esc(s.label)}</span><b>${esc(s.value)}</b></div>`).join("")}</div>` : ""}
    <table><thead><tr>${opts.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
    <tbody>${opts.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
    <div style="margin-top:10px;font-size:9.5px;color:#94a3b8">${opts.rows.length} record(s)</div>
    ${brandFooter(brand)}`;
  return printDocument(body, brand, opts.title);
}

/** Letter-style document (offer letter, appointment letter, payslip note, …). */
export function exportLetterPdf(opts: {
  title: string;
  reference?: string;
  recipient?: { name: string; lines: string[] };
  bodyHtml: string;
  table?: { columns: string[]; rows: (string | number)[][] };
  signatory?: { name: string; designation: string };
  note?: string;
}) {
  const brand = brandStore.get();
  const body = `
    ${brandHeader(brand, opts.title, opts.reference)}
    ${opts.recipient ? `<div class="body-copy"><b>${esc(opts.recipient.name)}</b><br/>${opts.recipient.lines.map(esc).join("<br/>")}</div><br/>` : ""}
    <div class="body-copy">${opts.bodyHtml}</div>
    ${opts.table ? `<table style="margin-top:16px"><thead><tr>${opts.table.columns.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead>
      <tbody>${opts.table.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : ""}
    <div class="sig">
      <div><div class="line"></div><b>${esc(opts.signatory?.name ?? "Authorised Signatory")}</b><br/>
        <span style="color:#64748b">${esc(opts.signatory?.designation ?? "Human Resources")}, ${esc(brand.name)}</span></div>
      <div><div class="line"></div><b>Candidate / Employee acceptance</b><br/>
        <span style="color:#64748b">Name, signature &amp; date</span></div>
    </div>
    ${brandFooter(brand, opts.note)}`;
  return printDocument(body, brand, opts.title);
}

/** Fill {{tokens}} in a template body. */
export function fillTokens(body: string, values: Record<string, string>) {
  return body.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, k: string) => values[k] ?? `—`);
}

/**
 * Wide matrix report (YTD summary, PF statement …): a left label column, one
 * column per period and a total column, with optional group header rows.
 */
export function exportMatrixPdf(opts: {
  title: string;
  subtitle?: string;
  details?: { label: string; value: string }[];
  columns: string[];
  totalLabel?: string;
  groups: { name?: string; rows: { label: string; values: (string | number)[]; total?: string | number; strong?: boolean }[] }[];
  note?: string;
}) {
  const brand = brandStore.get();
  const span = opts.columns.length + (opts.totalLabel ? 2 : 1);
  const body = `
    ${brandHeader(brand, opts.title, opts.subtitle)}
    ${opts.details?.length
      ? `<table style="margin-bottom:14px"><tbody>${opts.details
          .map((d) => `<tr><td style="width:26%;color:#64748b">${esc(d.label)}</td><td><b>${esc(d.value)}</b></td></tr>`)
          .join("")}</tbody></table>`
      : ""}
    <table>
      <thead><tr><th>${esc(opts.title)}</th>${opts.columns.map((c) => `<th style="text-align:right">${esc(c)}</th>`).join("")}
      ${opts.totalLabel ? `<th style="text-align:right">${esc(opts.totalLabel)}</th>` : ""}</tr></thead>
      <tbody>
        ${opts.groups
          .map(
            (g) => `
          ${g.name ? `<tr><td colspan="${span}" style="background:#eef6f5;font-weight:700;color:${brand.accent}">${esc(g.name)}</td></tr>` : ""}
          ${g.rows
            .map(
              (r) => `<tr>
              <td style="${r.strong ? "font-weight:700" : ""}">${esc(r.label)}</td>
              ${r.values.map((v) => `<td style="text-align:right;${r.strong ? "font-weight:700" : ""}">${esc(v)}</td>`).join("")}
              ${opts.totalLabel ? `<td style="text-align:right;font-weight:700">${esc(r.total ?? "")}</td>` : ""}
            </tr>`,
            )
            .join("")}`,
          )
          .join("")}
      </tbody>
    </table>
    ${brandFooter(brand, opts.note)}`;
  return printDocument(body, brand, opts.title);
}

/** Statutory-style payslip for a single pay period. */
export function exportPayslipPdf(opts: {
  employee: { name: string; id: string; role: string; dept: string; branch: string };
  statutory?: { label: string; value: string }[];
  period: string;
  earnings: { label: string; amount: number }[];
  deductions: { label: string; amount: number }[];
  net: number;
  status?: string;
}) {
  const brand = brandStore.get();
  const rupee = (n: number) => n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const gross = opts.earnings.reduce((s, e) => s + e.amount, 0);
  const ded = opts.deductions.reduce((s, e) => s + e.amount, 0);
  const rows = Math.max(opts.earnings.length, opts.deductions.length);
  const cell = (x?: { label: string; amount: number }) =>
    x ? `<td>${esc(x.label)}</td><td style="text-align:right">${rupee(x.amount)}</td>` : `<td></td><td></td>`;
  const info = [
    ["Employee", `${opts.employee.name} (${opts.employee.id})`],
    ["Designation", opts.employee.role],
    ["Department", opts.employee.dept],
    ["Location", opts.employee.branch],
    ...(opts.statutory ?? []).map((s) => [s.label, s.value] as [string, string]),
  ] as [string, string][];

  const body = `
    ${brandHeader(brand, "Payslip", `Pay period · ${opts.period}`)}
    <table style="margin-bottom:14px"><tbody>
      ${info.map(([k, v]) => `<tr><td style="width:26%;color:#64748b">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join("")}
    </tbody></table>
    <table>
      <thead><tr><th>Earnings</th><th style="text-align:right">Amount (₹)</th><th>Deductions</th><th style="text-align:right">Amount (₹)</th></tr></thead>
      <tbody>
        ${Array.from({ length: rows }, (_, i) => `<tr>${cell(opts.earnings[i])}${cell(opts.deductions[i])}</tr>`).join("")}
        <tr><td style="font-weight:700">Gross Earnings</td><td style="text-align:right;font-weight:700">${rupee(gross)}</td>
            <td style="font-weight:700">Total Deductions</td><td style="text-align:right;font-weight:700">${rupee(ded)}</td></tr>
      </tbody>
    </table>
    <div class="kpis" style="margin-top:14px">
      <div class="kpi"><span>Net Pay</span><b>₹ ${rupee(opts.net)}</b></div>
      <div class="kpi"><span>Status</span><b>${esc(opts.status ?? "Paid")}</b></div>
      <div class="kpi"><span>Pay Period</span><b>${esc(opts.period)}</b></div>
    </div>
    ${brandFooter(brand)}`;
  return printDocument(body, brand, `Payslip ${opts.period}`);
}
