export type ParticipantRow = {
  id: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
  alpa_count: number;
  status_label: string;
  status_tone: "neutral" | "success" | "warning";
  status_reason: string | null;
};
