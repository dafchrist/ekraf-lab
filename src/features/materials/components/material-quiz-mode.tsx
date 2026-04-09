"use client";

import { useMemo, useState } from "react";
import type { MaterialQuizItem } from "@/features/materials/types/material";
import { evaluateQuizAnswer } from "@/features/materials/services/quiz-evaluator";
import { InlineSpinner } from "@/components/ui/inline-spinner";
import styles from "./material-quiz-mode.module.css";

type MaterialQuizModeProps = {
  materialId: string;
  materialDay: number;
  quizItems: MaterialQuizItem[];
  initialAnswers?: string[];
};

export function MaterialQuizMode({
  materialId,
  materialDay,
  quizItems,
  initialAnswers,
}: MaterialQuizModeProps) {
  const storageKey = useMemo(() => `quiz_answers_${materialId}`, [materialId]);
  const [answers, setAnswers] = useState<string[]>(() => {
    if (initialAnswers && initialAnswers.length > 0) {
      return quizItems.map((_, index) => initialAnswers[index] ?? "");
    }
    if (typeof window === "undefined") return quizItems.map(() => "");
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return quizItems.map(() => "");
      const parsed = JSON.parse(raw) as string[];
      if (!Array.isArray(parsed)) return quizItems.map(() => "");
      return quizItems.map((_, index) => parsed[index] ?? "");
    } catch {
      return quizItems.map(() => "");
    }
  });
  const [revealed, setRevealed] = useState<boolean[]>(() => quizItems.map(() => false));
  const [saveInfo, setSaveInfo] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);

  function updateAnswer(index: number, value: string) {
    setAnswers((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  }

  function toggleReveal(index: number) {
    setRevealed((prev) => prev.map((item, idx) => (idx === index ? !item : item)));
  }

  async function saveAnswers() {
    const payload = answers.map((answerText, index) => ({
      questionIndex: index,
      answerText,
    }));

    window.localStorage.setItem(storageKey, JSON.stringify(answers));
    setIsSaving(true);
    try {
      const response = await fetch("/api/materials/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          day: materialDay,
          attempts: payload,
        }),
      });

      if (!response.ok) {
        const result = (await response.json()) as { error?: string };
        throw new Error(result.error ?? "Gagal menyimpan jawaban");
      }

      setSaveInfo(`Jawaban tersimpan ke akun pada ${new Date().toLocaleTimeString("id-ID")}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Gagal menyimpan jawaban";
      setSaveInfo(`${message}. Jawaban lokal tetap tersimpan.`);
    } finally {
      setIsSaving(false);
    }
  }

  const summary = useMemo(() => {
    const feedbacks = quizItems.map((quiz, index) => evaluateQuizAnswer(answers[index] ?? "", quiz.answer_guide));
    const answeredCount = answers.filter((answer) => answer.trim().length > 0).length;
    const average =
      feedbacks.length > 0
        ? Math.round(feedbacks.reduce((sum, feedback) => sum + feedback.score, 0) / feedbacks.length)
        : 0;
    const completed = answeredCount === quizItems.length && quizItems.length > 0;
    return { answeredCount, average, completed };
  }, [answers, quizItems]);

  return (
    <div className={styles.root}>
      <div className={styles.summary}>
        <p>
          <strong>Skor total:</strong> {summary.average}%
        </p>
        <p>
          <strong>Progress:</strong> {summary.answeredCount}/{quizItems.length} terjawab
        </p>
        <p>
          <strong>Status:</strong> {summary.completed ? "Selesai" : "Belum selesai"}
        </p>
      </div>

      {quizItems.map((quiz, index) => {
        const feedback = evaluateQuizAnswer(answers[index] ?? "", quiz.answer_guide);
        const feedbackClass = feedback.tone === "good"
          ? styles.feedbackGood
          : feedback.tone === "mid"
            ? styles.feedbackMid
            : styles.feedbackLow;

        return (
          <div
            key={`${materialId}-quiz-${quiz.question}`}
            className={styles.item}
          >
            <p className={styles.question}>
              Q{index + 1}. {quiz.question}
            </p>

            <textarea
              value={answers[index] ?? ""}
              onChange={(event) => updateAnswer(index, event.target.value)}
              placeholder="Tulis jawabanmu di sini..."
              rows={4}
              className={styles.textarea}
            />

            <p className={`${styles.feedback} ${feedbackClass}`}>
              Feedback otomatis: {feedback.label} ({feedback.score}% kecocokan kata kunci)
            </p>

            <div className={styles.actions}>
              <button
                type="button"
                onClick={() => toggleReveal(index)}
                disabled={isSaving}
                className={styles.btn}
              >
                {revealed[index] ? "Sembunyikan panduan" : "Lihat panduan jawaban"}
              </button>
              <button
                type="button"
                onClick={saveAnswers}
                disabled={isSaving}
                className={styles.btnPrimary}
              >
                {isSaving ? <InlineSpinner size={12} /> : null}
                {isSaving ? "Menyimpan..." : "Simpan jawaban"}
              </button>
            </div>

            {revealed[index] ? (
              <p className={styles.guide}>
                <strong>Panduan:</strong> {quiz.answer_guide}
              </p>
            ) : null}
          </div>
        );
      })}
      {saveInfo ? <p className={styles.saveInfo}>{saveInfo}</p> : null}
    </div>
  );
}
