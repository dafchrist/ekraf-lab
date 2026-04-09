import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  buildMentorExampleStepReadme,
  getMentorExampleDownloadFiles,
  getMentorExampleProject,
} from "@/features/example-projects/services/example-project-service";
import { createStoredZip } from "@/features/example-projects/utils/zip";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const projectId = url.searchParams.get("project") ?? undefined;
    const dayParam = Number(url.searchParams.get("day") ?? "0");
    const day = Number.isInteger(dayParam) && dayParam > 0 ? dayParam : undefined;

    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin_mentor") {
      return new NextResponse("Forbidden", { status: 403 });
    }

    const project = getMentorExampleProject(projectId);
    const files = getMentorExampleDownloadFiles(project.id, day);
    const stepReadme = buildMentorExampleStepReadme(project.id, day);
    const zipFiles = stepReadme ? [...files, stepReadme] : files;

    if (zipFiles.length === 0) {
      return new NextResponse("No files available for selected step", { status: 404 });
    }

    const zipBuffer = createStoredZip(zipFiles);
    const safeId = project.id.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
    const filename = `${safeId}${day ? `-hari-${day}` : "-full"}.zip`;

    return new NextResponse(zipBuffer as BodyInit, {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return new NextResponse(message, { status: 500 });
  }
}
