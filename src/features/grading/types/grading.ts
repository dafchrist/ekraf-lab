export type GradeItem = {
  id: string;
  assignment_id: string;
  participant_id: string;
  submission_id: string | null;
  score_auto: number;
  score_manual: number;
  penalty_late: number;
  score_final: number;
  feedback: string | null;
  graded_at: string | null;
};

export type GradeComponentItem = {
  criterion_key: string;
  weight_percent: number;
  score_auto: number;
  score_manual: number;
  note: string | null;
};
