import { Badge } from "@/components/ui/badge";
import type { MaterialItem } from "@/features/materials/types/material";
import { MaterialQuizMode } from "@/features/materials/components/material-quiz-mode";
import styles from "./material-reader.module.css";

type MaterialReaderProps = {
  material: MaterialItem;
  quizMode?: "interactive" | "preview";
  initialQuizAnswers?: string[];
};

export function MaterialReader({
  material,
  quizMode = "preview",
  initialQuizAnswers,
}: MaterialReaderProps) {
  const renderRichText = (text: string) => {
    const parts = text.split(/(`[^`]+`)/g);
    return parts.map((part, index) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={`${text}-${index}`} className={styles.inlineCode}>
            {part.slice(1, -1)}
          </code>
        );
      }
      return <span key={`${text}-${index}`}>{part}</span>;
    });
  };

  return (
    <article className={styles.reader}>
      <div className={styles.metaRow}>
        <Badge tone={material.session.is_assessment ? "warning" : "neutral"}>
          Hari {material.session.day_number}
        </Badge>
        <Badge tone="neutral">{material.session.phase}</Badge>
        {material.session.is_assessment ? <Badge tone="warning">assessment</Badge> : null}
      </div>

      <h2 className={styles.title}>{material.title}</h2>
      <p className={styles.subtitle}>
        {material.session.module_title} · {material.session.session_date}
      </p>
      <p className={styles.lead}>{material.description}</p>
      <p className={styles.summary}>{material.summary}</p>
      {material.pdf_download_url ? (
        <p className={styles.labelLine}>
          <a href={material.pdf_download_url} className={styles.linkButton}>
            Download PDF Materi
          </a>
        </p>
      ) : null}

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Topik Utama</h3>
        <ul className={styles.list}>
          {material.key_topics.map((topic) => (
            <li key={`${material.id}-topic-${topic}`}>{topic}</li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Tujuan Belajar</h3>
        <ul className={styles.list}>
          {material.learning_objectives.map((objective) => (
            <li key={`${material.id}-objective-${objective}`}>{objective}</li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Panduan Belajar Bertahap</h3>
        <ol className={styles.orderedList}>
          {material.study_steps.map((step) => (
            <li key={`${material.id}-step-${step}`}>{step}</li>
          ))}
        </ol>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Penjelasan Materi</h3>
        <div className={styles.chapterGrid}>
          {material.chapters.map((chapter) => (
            <div key={`${material.id}-chapter-${chapter.title}`} className={styles.chapterCard}>
              <h4 className={styles.chapterTitle}>{chapter.title}</h4>
              {chapter.paragraphs.map((paragraph) => (
                <p key={`${material.id}-${chapter.title}-${paragraph}`} className={styles.paragraph}>
                  {renderRichText(paragraph)}
                </p>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Contoh Kode</h3>
        <div className={styles.exampleGrid}>
          {material.code_examples.map((example) => (
            <div key={`${material.id}-example-${example.title}`} className={styles.exampleCard}>
              <div className={styles.exampleHeader}>
                <p className={styles.exampleTitle}>{example.title}</p>
                <span className={styles.lang}>{example.language}</span>
              </div>
              <pre className={styles.codeBlock}>
                <code>{example.code}</code>
              </pre>
              <p className={styles.exampleNote}>{example.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Praktik & Deliverables</h3>
        <p className={styles.labelLine}>
          <strong>Praktik:</strong> {material.practice}
        </p>
        <ul className={styles.list}>
          {material.deliverables.map((deliverable) => (
            <li key={`${material.id}-deliverable-${deliverable}`}>{deliverable}</li>
          ))}
        </ul>
        {material.assessment_note ? (
          <p className={styles.warn}>
            <strong>Catatan assessment:</strong> {material.assessment_note}
          </p>
        ) : null}
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Kesalahan Umum yang Harus Dihindari</h3>
        <ul className={styles.list}>
          {material.common_errors.map((errorItem) => (
            <li key={`${material.id}-error-${errorItem}`}>{errorItem}</li>
          ))}
        </ul>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Studi Kasus UMKM</h3>
        <p className={styles.labelLine}>
          <strong>{material.case_study.title}</strong>
        </p>
        <p className={styles.paragraph}>{material.case_study.context}</p>
        <p className={styles.labelLine}>
          <strong>Tugas yang dikerjakan:</strong>
        </p>
        <ul className={styles.list}>
          {material.case_study.tasks.map((task) => (
            <li key={`${material.id}-case-task-${task}`}>{task}</li>
          ))}
        </ul>
        <p className={styles.labelLine}>
          <strong>Output yang diharapkan:</strong> {material.case_study.expected_outcome}
        </p>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Mini Quiz</h3>
        {quizMode === "interactive" ? (
          <MaterialQuizMode
            materialId={material.id}
            materialDay={material.session.day_number}
            quizItems={material.mini_quiz}
            initialAnswers={initialQuizAnswers}
          />
        ) : (
          <div className={styles.exampleGrid}>
            {material.mini_quiz.map((quiz, index) => (
              <details key={`${material.id}-quiz-${quiz.question}`} className={styles.details}>
                <summary className={styles.summaryTrigger}>
                  Q{index + 1}. {quiz.question}
                </summary>
                <p className={styles.paragraph}>{quiz.answer_guide}</p>
              </details>
            ))}
          </div>
        )}
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Referensi Resmi</h3>
        <ul className={styles.list}>
          {material.references.map((reference) => (
            <li key={`${material.id}-ref-${reference.url}`}>
              <a href={reference.url} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>
                {reference.label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
