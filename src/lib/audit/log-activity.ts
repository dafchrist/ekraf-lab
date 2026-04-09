import { createSupabaseServerClient } from "@/lib/supabase/server";

type LogActivityParams = {
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>;
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  payload?: Record<string, unknown>;
};

export async function logActivityBestEffort(params: LogActivityParams) {
  try {
    const { error } = await params.supabase.from("activity_logs").insert({
      actor_id: params.actorId,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      payload: params.payload ?? {},
    });

    if (error) {
      console.error("Failed to write activity log:", error.message);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown activity log error";
    console.error("Activity log exception:", message);
  }
}
