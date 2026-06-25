import { ValidationReport } from "@/types";

export function reportToJson(report: ValidationReport): string {
  return JSON.stringify(report, null, 2);
}

export function downloadJson(report: ValidationReport): void {
  const content = reportToJson(report);
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const slug = (report.input.productName || "report").toLowerCase().replace(/\s+/g, "-");
  a.href = url;
  a.download = `launchguard-${slug}-${report.id.slice(0, 6)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
