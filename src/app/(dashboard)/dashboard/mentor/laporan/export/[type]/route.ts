import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logActivityBestEffort } from "@/lib/audit/log-activity";
import {
  getAttendanceReportRows,
  getGraduationReportRows,
  getGradesReportRows,
  getSubmissionReportRows,
  toCsv,
} from "@/features/reports/services/report-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ type: string }> },
) {
  const { type } = await context.params;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (profile?.role !== "admin_mentor") {
    return new NextResponse("Forbidden", { status: 403 });
  }

  let rows: Record<string, unknown>[] = [];
  if (type === "absensi") rows = await getAttendanceReportRows();
  if (type === "submission") rows = await getSubmissionReportRows();
  if (type === "nilai") rows = await getGradesReportRows();
  if (type === "kelulusan") rows = await getGraduationReportRows();

  if (!["absensi", "submission", "nilai", "kelulusan"].includes(type)) {
    return new NextResponse("Invalid report type", { status: 400 });
  }

  if (!rows.length) {
    await logActivityBestEffort({
      supabase,
      actorId: user.id,
      action: "report.exported",
      entityType: "report",
      entityId: null,
      payload: { type, row_count: 0 },
    });
    return new NextResponse("", {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${type}.csv"`,
      },
    });
  }

  const csv = toCsv(rows);
  await logActivityBestEffort({
    supabase,
    actorId: user.id,
    action: "report.exported",
    entityType: "report",
    entityId: null,
    payload: { type, row_count: rows.length },
  });
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${type}.csv"`,
    },
  });
}
