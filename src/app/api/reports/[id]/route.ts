import { NextRequest, NextResponse } from "next/server";
import { getReport } from "@/lib/report-store";
import { getSampleReport } from "@/lib/sample-reports";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Check static sample reports first (no DB needed)
  const sample = getSampleReport(id);
  if (sample) return NextResponse.json(sample);

  const report = await getReport(id);
  if (!report) {
    return NextResponse.json({ error: "Report not found" }, { status: 404 });
  }

  return NextResponse.json(report);
}
