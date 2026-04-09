export type ProgramPhase =
  | "Foundation"
  | "Interactivity"
  | "Modern Tools"
  | "Final Project";

export type ProgramSession = {
  day: number;
  date: string;
  phase: ProgramPhase;
  moduleTitle: string;
  focus: string;
  assessment: boolean;
  submissionMode: "file" | "git";
};

export const PROGRAM_SESSIONS: ProgramSession[] = [
  {
    day: 1,
    date: "2026-02-23",
    phase: "Foundation",
    moduleTitle: "Pengenalan Web Development",
    focus: "HTML dasar dan setup tools",
    assessment: false,
    submissionMode: "file",
  },
  {
    day: 2,
    date: "2026-02-25",
    phase: "Foundation",
    moduleTitle: "HTML Lanjutan",
    focus: "Form, table, multimedia, semantic HTML",
    assessment: false,
    submissionMode: "file",
  },
  {
    day: 3,
    date: "2026-02-27",
    phase: "Foundation",
    moduleTitle: "CSS Dasar",
    focus: "Selector, typography, box model",
    assessment: false,
    submissionMode: "file",
  },
  {
    day: 4,
    date: "2026-03-02",
    phase: "Foundation",
    moduleTitle: "CSS Layout",
    focus: "Flexbox, responsive, media query",
    assessment: true,
    submissionMode: "file",
  },
  {
    day: 5,
    date: "2026-03-04",
    phase: "Interactivity",
    moduleTitle: "JavaScript Dasar",
    focus: "Variabel, tipe data, kondisional",
    assessment: false,
    submissionMode: "file",
  },
  {
    day: 6,
    date: "2026-03-06",
    phase: "Interactivity",
    moduleTitle: "JS Loop Function Array",
    focus: "Loop, function, array method",
    assessment: false,
    submissionMode: "file",
  },
  {
    day: 7,
    date: "2026-03-09",
    phase: "Interactivity",
    moduleTitle: "DOM Manipulation",
    focus: "Manipulasi elemen dan class",
    assessment: false,
    submissionMode: "file",
  },
  {
    day: 8,
    date: "2026-03-11",
    phase: "Interactivity",
    moduleTitle: "Events LocalStorage",
    focus: "Event handling dan local storage",
    assessment: true,
    submissionMode: "file",
  },
  {
    day: 9,
    date: "2026-03-13",
    phase: "Modern Tools",
    moduleTitle: "Git GitHub",
    focus: "Version control dan workflow dasar",
    assessment: false,
    submissionMode: "file",
  },
  {
    day: 10,
    date: "2026-03-30",
    phase: "Modern Tools",
    moduleTitle: "CSS Framework",
    focus: "Bootstrap dan Tailwind",
    assessment: false,
    submissionMode: "file",
  },
  {
    day: 11,
    date: "2026-04-01",
    phase: "Modern Tools",
    moduleTitle: "API Fetch",
    focus: "Fetch, async-await, integrasi API",
    assessment: false,
    submissionMode: "file",
  },
  {
    day: 12,
    date: "2026-04-06",
    phase: "Modern Tools",
    moduleTitle: "Deployment",
    focus: "Publish ke Netlify/Vercel",
    assessment: true,
    submissionMode: "file",
  },
  {
    day: 13,
    date: "2026-04-08",
    phase: "Final Project",
    moduleTitle: "Planning dan Design",
    focus: "Riset UMKM, wireframe, perencanaan",
    assessment: false,
    submissionMode: "git",
  },
  {
    day: 14,
    date: "2026-04-10",
    phase: "Final Project",
    moduleTitle: "Development Sprint 1",
    focus: "Struktur HTML dan layout CSS",
    assessment: false,
    submissionMode: "git",
  },
  {
    day: 15,
    date: "2026-04-13",
    phase: "Final Project",
    moduleTitle: "Development Sprint 2",
    focus: "Fitur JS dan finishing",
    assessment: false,
    submissionMode: "git",
  },
  {
    day: 16,
    date: "2026-04-15",
    phase: "Final Project",
    moduleTitle: "Presentasi Final",
    focus: "Demo, penilaian, sertifikasi",
    assessment: true,
    submissionMode: "git",
  },
];
