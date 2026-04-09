import { redirect } from "next/navigation";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";

export const dynamic = "force-dynamic";

export default async function DashboardEntryPage() {
  const role = await getCurrentUserRole();

  if (role === "admin_mentor") {
    redirect("/dashboard/mentor");
  }

  redirect("/dashboard/peserta");
}
