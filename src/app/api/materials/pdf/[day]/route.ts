import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getMaterialPdfFileName } from "@/features/materials/services/material-pdf";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { getPesertaMaterialByDay } from "@/features/materials/services/material-service";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ day: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const day = Number((await context.params).day);
  if (!Number.isInteger(day) || day < 1 || day > 16) {
    return new NextResponse("Invalid material day", { status: 400 });
  }

  const fileName = getMaterialPdfFileName(day);
  if (!fileName) {
    return new NextResponse("Material PDF not found", { status: 404 });
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    const material = await getPesertaMaterialByDay(day);
    if (!material) {
      return new NextResponse("Material not released yet", { status: 403 });
    }
  }

  const filePath = path.join(process.cwd(), "docs", "modul", fileName);

  try {
    const buffer = await readFile(filePath);
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new NextResponse("Material PDF not found", { status: 404 });
  }
}
