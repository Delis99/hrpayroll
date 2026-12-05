import { writeFile } from "node:fs/promises";
import { settle } from "../src/settlement.ts";
import { parcels, options } from "../examples/synthetic.ts";

const result = settle(parcels, options);
const money = (value: number) => `$${(value / 100).toFixed(2)}`;
const escape = (value: string) => value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);
const row = result.statements.map((s, i) => {
  const y = 365 + i * 69;
  return `<rect x="48" y="${y - 31}" width="944" height="63" rx="8" fill="${i % 2 ? "#f4f7fa" : "#fff"}"/>
    <text x="72" y="${y + 7}" class="cell">${escape(s.driverId)}</text>
    <text x="370" y="${y + 7}" class="cell">${s.packages}</text>
    <text x="522" y="${y + 7}" class="cell">${money(s.incentiveCents)}</text>
    <text x="687" y="${y + 7}" class="${s.status === "READY" ? "ready" : "pending"}">${s.status === "READY" ? "Ready" : "Rate needed"}</text>
    <text x="950" y="${y + 7}" text-anchor="end" class="cell">${s.finalPayoutCents === null ? "Pending" : money(s.finalPayoutCents)}</text>`;
}).join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="650" viewBox="0 0 1040 650" role="img" aria-labelledby="title desc">
<title id="title">HR Payroll synthetic portfolio preview</title>
<desc id="desc">An illustrative dashboard showing ${result.statements.length} demo driver statements, ${money(result.readyPayoutCents)} ready payout and ${result.pendingDrivers} pending rate. All values are fictional.</desc>
<style>text{font-family:system-ui,-apple-system,sans-serif}.small{font-size:13px;fill:#61718a}.label{font-size:13px;font-weight:600;fill:#64748b;letter-spacing:1px}.cell{font-size:17px;fill:#17283e}.ready{font-size:15px;fill:#06755c;font-weight:600}.pending{font-size:15px;fill:#985a10;font-weight:600}.metric{font-size:34px;fill:#142a44;font-weight:700}</style>
<rect width="1040" height="650" rx="20" fill="#edf2f7"/>
<rect width="1040" height="105" rx="20" fill="#102b46"/><rect y="70" width="1040" height="35" fill="#102b46"/>
<text x="48" y="46" font-size="24" font-weight="700" fill="#fff">HR Payroll</text>
<text x="48" y="76" font-size="14" fill="#bfcedf">Engineering portfolio · Settlement overview</text>
<rect x="713" y="34" width="279" height="34" rx="17" fill="#23435e"/>
<text x="852" y="56" text-anchor="middle" font-size="12" fill="#d8f8e9" font-weight="600">SYNTHETIC DATA · OFFLINE EXAMPLE</text>
<text x="48" y="147" font-size="20" fill="#17283e" font-weight="650">Demo period</text><text x="48" y="172" class="small">January 5–11, 2030 · Fictional drivers and compensation</text>
<rect x="48" y="195" width="298" height="98" rx="12" fill="#fff"/><text x="72" y="225" class="label">DRIVER STATEMENTS</text><text x="72" y="269" class="metric">${result.statements.length}</text>
<rect x="371" y="195" width="298" height="98" rx="12" fill="#fff"/><text x="395" y="225" class="label">READY PAYOUT</text><text x="395" y="269" class="metric">${money(result.readyPayoutCents)}</text>
<rect x="694" y="195" width="298" height="98" rx="12" fill="#fff"/><text x="718" y="225" class="label">PENDING RATE</text><text x="718" y="269" class="metric">${result.pendingDrivers}</text>
<text x="72" y="322" class="label">DEMO DRIVER</text><text x="370" y="322" class="label">PACKAGES</text><text x="522" y="322" class="label">INCENTIVE</text><text x="687" y="322" class="label">STATUS</text><text x="950" y="322" text-anchor="end" class="label">FINAL AMOUNT</text>
${row}
<text x="48" y="590" class="small">Missing rates remain visible and prevent an incomplete statement from being marked ready.</text>
<text x="48" y="616" class="small">Illustration generated from the committed synthetic fixture. No company records or production connection.</text>
</svg>\n`;
await writeFile(new URL("../docs/preview.svg", import.meta.url), svg);
console.log("Generated docs/preview.svg from synthetic fixtures.");
