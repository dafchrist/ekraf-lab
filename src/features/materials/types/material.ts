export type MaterialSessionInfo = {
  day_number: number;
  session_date: string;
  module_title: string;
  phase: string;
  is_assessment: boolean;
};

export type MaterialReference = {
  label: string;
  url: string;
};

export type MaterialChapter = {
  title: string;
  paragraphs: string[];
};

export type MaterialCodeExample = {
  title: string;
  language: "html" | "css" | "javascript" | "bash" | "tsx" | "json" | "sql";
  code: string;
  explanation: string;
};

export type MaterialCaseStudy = {
  title: string;
  context: string;
  tasks: string[];
  expected_outcome: string;
};

export type MaterialQuizItem = {
  question: string;
  answer_guide: string;
};

export type MaterialItem = {
  id: string;
  title: string;
  description: string;
  summary: string;
  pdf_download_url: string | null;
  key_topics: string[];
  learning_objectives: string[];
  study_steps: string[];
  practice: string;
  deliverables: string[];
  assessment_note: string | null;
  references: MaterialReference[];
  chapters: MaterialChapter[];
  code_examples: MaterialCodeExample[];
  common_errors: string[];
  case_study: MaterialCaseStudy;
  mini_quiz: MaterialQuizItem[];
  session: MaterialSessionInfo;
};
