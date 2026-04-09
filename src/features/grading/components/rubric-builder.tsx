"use client";

import { useMemo, useState } from "react";
import { getDefaultRubric, type RubricCriterion } from "@/features/grading/services/rubric-service";
import styles from "./rubric-builder.module.css";

function normalizeKey(input: string) {
  return input.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

function createEmptyCriterion(index: number): RubricCriterion {
  return {
    key: `criterion_${index + 1}`,
    label: "",
    weight_percent: 0,
    note: null,
  };
}

export function RubricBuilder() {
  const [enabled, setEnabled] = useState(false);
  const [criteria, setCriteria] = useState<RubricCriterion[]>(
    getDefaultRubric({ submissionMode: "file" }),
  );

  const totalWeight = useMemo(
    () => Number(criteria.reduce((sum, item) => sum + Number(item.weight_percent || 0), 0).toFixed(1)),
    [criteria],
  );

  const jsonValue = useMemo(
    () => (enabled ? JSON.stringify(criteria) : ""),
    [enabled, criteria],
  );

  function applyPreset(type: "file" | "git" | "final") {
    if (type === "final") {
      setCriteria(getDefaultRubric({ submissionMode: "git", dayNumber: 16 }));
      return;
    }
    setCriteria(getDefaultRubric({ submissionMode: type }));
  }

  function updateCriterion(index: number, patch: Partial<RubricCriterion>) {
    setCriteria((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        return { ...item, ...patch };
      }),
    );
  }

  function removeCriterion(index: number) {
    setCriteria((prev) => prev.filter((_, idx) => idx !== index));
  }

  function addCriterion() {
    setCriteria((prev) => [...prev, createEmptyCriterion(prev.length)]);
  }

  return (
    <div className={styles.wrap}>
      <input type="hidden" name="rubric_config" value={jsonValue} />
      <label className={styles.row}>
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
        />
        Gunakan rubrik custom (dinamis)
      </label>

      <p className={styles.hint}>
        Jika nonaktif, sistem akan memakai rubrik default otomatis berdasarkan fase assignment.
      </p>

      {enabled ? (
        <>
          <div className={styles.row}>
            <button type="button" className={styles.btnGhost} onClick={() => applyPreset("file")}>
              Preset File
            </button>
            <button type="button" className={styles.btnGhost} onClick={() => applyPreset("git")}>
              Preset Git
            </button>
            <button type="button" className={styles.btnGhost} onClick={() => applyPreset("final")}>
              Preset Final Project
            </button>
            <button type="button" className={styles.btn} onClick={addCriterion}>
              Tambah Kriteria
            </button>
          </div>

          <div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Label</th>
                  <th>Bobot (%)</th>
                  <th>Catatan</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {criteria.map((item, index) => (
                  <tr key={`${item.key}-${index}`}>
                    <td>
                      <input
                        className={styles.input}
                        value={item.key}
                        onChange={(event) =>
                          updateCriterion(index, { key: normalizeKey(event.target.value) })
                        }
                      />
                    </td>
                    <td>
                      <input
                        className={styles.input}
                        value={item.label}
                        onChange={(event) => {
                          const label = event.target.value;
                          updateCriterion(index, {
                            label,
                            key: item.key ? item.key : normalizeKey(label),
                          });
                        }}
                      />
                    </td>
                    <td>
                      <input
                        className={styles.input}
                        type="number"
                        min={0}
                        step="0.1"
                        value={item.weight_percent}
                        onChange={(event) =>
                          updateCriterion(index, {
                            weight_percent: Number(event.target.value || 0),
                          })
                        }
                      />
                    </td>
                    <td>
                      <input
                        className={styles.input}
                        value={item.note ?? ""}
                        onChange={(event) =>
                          updateCriterion(index, {
                            note: event.target.value.trim() || null,
                          })
                        }
                      />
                    </td>
                    <td>
                      <button
                        type="button"
                        className={styles.removeBtn}
                        onClick={() => removeCriterion(index)}
                        disabled={criteria.length <= 1}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className={totalWeight === 100 ? styles.totalOk : styles.totalWarn}>
            Total bobot: {totalWeight}% (harus 100%)
          </p>
          <p className={styles.preview}>{jsonValue}</p>
        </>
      ) : null}
    </div>
  );
}
