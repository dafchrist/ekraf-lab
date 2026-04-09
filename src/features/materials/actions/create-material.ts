"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const MATERIAL_BUCKET = "materials";

function redirectWithError(message: string): never {
  redirect(`/dashboard/mentor/materi?error=${encodeURIComponent(message)}`);
}

function sanitizeFileName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function createMaterialAction(formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirectWithError("Akses ditolak.");
  }

  const sessionId = String(formData.get("session_id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const externalUrl = String(formData.get("external_url") ?? "").trim();
  const isPublished = String(formData.get("is_published") ?? "") === "on";
  const uploadFile = formData.get("file_upload");

  if (!sessionId || !title) {
    redirectWithError("Session dan judul materi wajib diisi.");
  }

  const hasFile = uploadFile instanceof File && uploadFile.size > 0;
  if (!hasFile && !externalUrl) {
    redirectWithError("Isi link eksternal atau upload file materi.");
  }

  let filePath: string | null = null;

  if (hasFile) {
    const file = uploadFile as File;
    const bytes = Buffer.from(await file.arrayBuffer());
    const safeName = sanitizeFileName(file.name || "materi");
    const uniquePath = `materi-${Date.now()}-${safeName}`;

    const adminClient = createSupabaseAdminClient();
    const { error: uploadError } = await adminClient.storage
      .from(MATERIAL_BUCKET)
      .upload(uniquePath, bytes, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

    if (uploadError) {
      redirectWithError(`Upload file gagal: ${uploadError.message}`);
    }

    filePath = uniquePath;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("materials").insert({
    session_id: sessionId,
    title,
    description: description || null,
    external_url: externalUrl || null,
    file_path: filePath,
    is_published: isPublished,
    created_by: user?.id ?? null,
  });

  if (error) {
    redirectWithError(`Gagal menyimpan materi: ${error.message}`);
  }

  revalidatePath("/dashboard/mentor/materi");
  revalidatePath("/dashboard/peserta/materi");
  redirect("/dashboard/mentor/materi?success=Materi%20berhasil%20ditambahkan");
}
