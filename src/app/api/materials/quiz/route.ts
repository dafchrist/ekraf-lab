import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { assertRateLimit } from "@/lib/security/rate-limit";
import { getPesertaMaterialByDay } from "@/features/materials/services/material-service";
import { evaluateQuizAnswer } from "@/features/materials/services/quiz-evaluator";

type SaveAttemptPayload = {
  questionIndex: number;
  answerText: string;
};

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      await assertRateLimit(`quiz-save:${user.id}`, 25, 60_000);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Rate limit tidak tersedia.";
      return NextResponse.json({ error: message }, { status: 429 });
    }

    const body = (await request.json()) as {
      day?: number;
      attempts?: SaveAttemptPayload[];
    };

    const day = Number(body.day ?? 0);
    if (!Number.isInteger(day) || day < 1 || day > 16) {
      return NextResponse.json({ error: "Invalid material day" }, { status: 400 });
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 403 });
    }

    if (profile.role !== "peserta") {
      return NextResponse.json({ error: "Only peserta can submit quiz answers" }, { status: 403 });
    }

    const material = await getPesertaMaterialByDay(day);
    if (!material) {
      return NextResponse.json({ error: "Material not released yet" }, { status: 403 });
    }

    const attempts = Array.isArray(body.attempts) ? body.attempts : [];
    if (attempts.length === 0) {
      return NextResponse.json({ error: "No attempts to save" }, { status: 400 });
    }

    if (attempts.length > material.mini_quiz.length) {
      return NextResponse.json({ error: "Too many attempts submitted" }, { status: 400 });
    }

    const seenQuestionIndexes = new Set<number>();

    for (const attempt of attempts) {
      const questionIndex = Number(attempt.questionIndex);
      if (!Number.isInteger(questionIndex)) {
        return NextResponse.json({ error: "Invalid question index" }, { status: 400 });
      }
      if (questionIndex < 0 || questionIndex >= material.mini_quiz.length) {
        return NextResponse.json({ error: "Question index out of range" }, { status: 400 });
      }
      if (seenQuestionIndexes.has(questionIndex)) {
        return NextResponse.json({ error: "Duplicate question index" }, { status: 400 });
      }
      seenQuestionIndexes.add(questionIndex);
    }

    const rows = attempts.map((attempt) => {
      const questionIndex = Number(attempt.questionIndex);
      const answerText = String(attempt.answerText ?? "").slice(0, 5000);
      const answerGuide = material.mini_quiz[questionIndex]?.answer_guide ?? "";
      const score = evaluateQuizAnswer(answerText, answerGuide).score;
      return {
        participant_id: user.id,
        material_day: day,
        question_index: questionIndex,
        answer_text: answerText,
        score_percent: score,
        is_completed: answerText.trim().length > 0,
      };
    });

    const { error } = await supabase
      .from("material_quiz_attempts")
      .upsert(rows, { onConflict: "participant_id,material_day,question_index" });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
