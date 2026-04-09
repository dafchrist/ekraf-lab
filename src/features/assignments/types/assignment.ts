export type AssignmentMode = "file" | "git";

export type AssignmentItem = {
  id: string;
  session_id: string;
  title: string;
  description: string | null;
  due_at: string;
  submission_mode: AssignmentMode;
  required_file_types: string[];
  max_score: number;
  is_published: boolean;
  rubric_config: unknown;
  session: {
    day_number: number;
    session_date: string;
    module_title: string;
    phase: string;
    is_assessment: boolean;
  };
};

export type SubmissionItem = {
  id: string;
  assignment_id: string;
  participant_id: string;
  attempt_number: number;
  state: "draft" | "submitted" | "missing";
  file_path: string | null;
  file_name: string | null;
  repo_url: string | null;
  live_url: string | null;
  submitted_at: string;
  is_late: boolean;
  late_days: number;
  file_url: string | null;
};
