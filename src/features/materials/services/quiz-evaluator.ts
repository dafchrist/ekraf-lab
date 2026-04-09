type Feedback = {
  score: number;
  label: string;
  tone: "good" | "mid" | "low";
};

const STOP_WORDS = new Set([
  "yang",
  "dan",
  "atau",
  "untuk",
  "dengan",
  "dari",
  "agar",
  "pada",
  "saat",
  "adalah",
  "lebih",
  "dalam",
  "karena",
  "sebagai",
]);

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
}

export function evaluateQuizAnswer(answer: string, guide: string): Feedback {
  const answerTokens = new Set(normalize(answer));
  const guideTokens = normalize(guide);

  if (guideTokens.length === 0) {
    return { score: 0, label: "Belum ada panduan", tone: "low" };
  }

  const matched = guideTokens.filter((token) => answerTokens.has(token)).length;
  const score = Math.round((matched / guideTokens.length) * 100);

  if (score >= 70) {
    return { score, label: "Jawaban sudah baik", tone: "good" };
  }
  if (score >= 40) {
    return { score, label: "Jawaban cukup, masih bisa diperdalam", tone: "mid" };
  }
  return { score, label: "Jawaban masih kurang sesuai panduan", tone: "low" };
}
