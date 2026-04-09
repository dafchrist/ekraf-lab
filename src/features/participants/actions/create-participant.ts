"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getActiveParticipantCount } from "@/features/participants/services/list-participants";

function redirectWithError(message: string): never {
  redirect(`/dashboard/mentor/peserta?error=${encodeURIComponent(message)}`);
}

export async function createParticipantAction(formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirectWithError("Akses ditolak. Hanya admin_mentor yang dapat menambah peserta.");
  }

  const fullName = String(formData.get("full_name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!fullName || !email) {
    redirectWithError("Nama lengkap dan email wajib diisi.");
  }

  const activeCount = await getActiveParticipantCount();
  if (activeCount >= 20) {
    redirectWithError("Kuota peserta aktif sudah penuh (20/20).");
  }

  const adminClient = createSupabaseAdminClient();

  const generatedPassword = `Temp#${crypto.randomUUID()}Aa1`;

  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password: generatedPassword,
    email_confirm: true,
    user_metadata: {
      full_name: fullName,
    },
  });

  if (error) {
    redirectWithError(error.message);
  }

  if (!data.user) {
    redirectWithError("Gagal membuat user peserta.");
  }

  const { error: profileUpdateError } = await adminClient
    .from("profiles")
    .update({ full_name: fullName, role: "peserta", is_active: true })
    .eq("id", data.user.id);

  if (profileUpdateError) {
    redirectWithError(`User dibuat, tetapi update profil gagal: ${profileUpdateError.message}`);
  }

  revalidatePath("/dashboard/mentor/peserta");
  redirect("/dashboard/mentor/peserta?success=Peserta%20berhasil%20ditambahkan");
}
