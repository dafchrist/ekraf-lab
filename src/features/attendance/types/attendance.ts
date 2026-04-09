export type AttendanceStatus = "hadir" | "izin" | "alpa";

export type AttendanceSession = {
  id: string;
  day_number: number;
  session_date: string;
  phase: string;
  module_title: string;
};

export type AttendanceParticipant = {
  id: string;
  full_name: string;
};

export type AttendanceRecordRow = {
  participant_id: string;
  status: AttendanceStatus;
  note: string | null;
};

export type AttendanceRecap = {
  participant_id: string;
  full_name: string;
  hadir_count: number;
  izin_count: number;
  alpa_count: number;
  day_five_alpa: boolean;
  warning_penalty: number;
  percentage: number;
  pass_minimum: boolean;
};
