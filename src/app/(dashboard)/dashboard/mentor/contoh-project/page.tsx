import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/app-shell";
import featureStyles from "@/components/dashboard/feature-page.module.css";
import localStyles from "./page.module.css";
import { CopyCodeButton } from "./copy-code-button";
import { Badge } from "@/components/ui/badge";
import { getCurrentUserRole } from "@/features/auth/services/get-profile-role";
import {
  getMentorExampleFileByPathVisibleByDay,
  getMentorExampleProject,
  getMentorExampleProjectStep,
  isMentorExampleFileNewOnDay,
  listMentorExampleFiles,
  listMentorExampleFilesVisibleByDay,
  listMentorExampleProjects,
  type ExampleProjectFile,
  type ExampleProjectFolder,
} from "@/features/example-projects/services/example-project-service";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ file?: string; project?: string; lang?: string; day?: string }>;
};

function iconForNode(node: ExampleProjectFolder | ExampleProjectFile) {
  if (node.type === "folder") return "[DIR]";
  if (node.language === "html") return "[HTML]";
  if (node.language === "css") return "[CSS]";
  if (node.language === "javascript") return "[JS]";
  if (node.language === "json") return "[JSON]";
  return "[FILE]";
}

function isVisibleForDay(node: ExampleProjectFile, selectedDay?: number) {
  if (!selectedDay) return true;
  const from = node.available_from_day ?? 1;
  const until = node.available_until_day;
  if (selectedDay < from) return false;
  if (typeof until === "number" && selectedDay > until) return false;
  return true;
}

function buildExampleProjectHref(params: {
  projectId: string;
  file?: string;
  lang?: string;
  day?: number;
}) {
  const query = new URLSearchParams();
  query.set("project", params.projectId);
  if (params.file) query.set("file", params.file);
  if (params.lang) query.set("lang", params.lang);
  if (params.day) query.set("day", String(params.day));
  return `/dashboard/mentor/contoh-project?${query.toString()}`;
}

function renderTree(
  node: ExampleProjectFolder | ExampleProjectFile,
  options: {
    selectedPath: string;
    projectId: string;
    langFilter?: string;
    dayFilter?: number;
  },
): ReactNode {
  if (node.type === "file") {
    if (options.langFilter && node.language !== options.langFilter) return null;
    if (!isVisibleForDay(node, options.dayFilter)) return null;
    const active = node.path === options.selectedPath;
    return (
      <Link
        key={node.path}
        href={buildExampleProjectHref({
          projectId: options.projectId,
          file: node.path,
          lang: options.langFilter,
          day: options.dayFilter,
        })}
        className={`${localStyles.fileLink} ${active ? localStyles.fileLinkActive : ""}`}
      >
        <span aria-hidden>{iconForNode(node)}</span>
        <span>{node.name}</span>
        {isMentorExampleFileNewOnDay(node, options.dayFilter) ? (
          <span className={localStyles.newTag}>baru</span>
        ) : null}
      </Link>
    );
  }

  const renderedChildren = node.children
    .map((child) => renderTree(child, options))
    .filter(Boolean);

  if (renderedChildren.length === 0) return null;

  return (
    <div key={node.path} className={localStyles.treeSection}>
      <div className={localStyles.treeFolderRow}>
        <span aria-hidden>{iconForNode(node)}</span>
        <span>{node.name}</span>
      </div>
      <div className={localStyles.treeChildren}>{renderedChildren}</div>
    </div>
  );
}

export default async function MentorExampleProjectPage({ searchParams }: PageProps) {
  const role = await getCurrentUserRole();
  if (role !== "admin_mentor") {
    redirect("/dashboard/peserta");
  }

  const params = await searchParams;
  const projects = listMentorExampleProjects();
  const project = getMentorExampleProject(params.project);
  const parsedDay = Number(params.day ?? "0");
  const dayFilter = Number.isInteger(parsedDay) && parsedDay > 0 ? parsedDay : undefined;
  const langFilter = params.lang && params.lang !== "all" ? params.lang : undefined;

  const allFiles = listMentorExampleFiles(project.id);
  const visibleByDay = listMentorExampleFilesVisibleByDay(project.id, dayFilter);
  const visibleFiles = langFilter ? visibleByDay.filter((fileNode) => fileNode.language === langFilter) : visibleByDay;
  const selectedFromQuery = params.file ? getMentorExampleFileByPathVisibleByDay(params.file, project.id, dayFilter) : null;
  const selectedFile = selectedFromQuery && (!langFilter || selectedFromQuery.language === langFilter)
    ? selectedFromQuery
    : (visibleFiles[0] ?? null);

  const allowedLanguages = Array.from(new Set(allFiles.map((fileNode) => fileNode.language)));
  const currentStep = getMentorExampleProjectStep(project.id, dayFilter);
  const dayOptions = project.teaching_steps;
  const downloadHref = `/api/example-projects/download?project=${encodeURIComponent(project.id)}${dayFilter ? `&day=${encodeURIComponent(String(dayFilter))}` : ""}`;

  return (
    <AppShell
      title="Contoh Project Mentor"
      subtitle="Browser struktur file dan kode untuk guide mentor menjelaskan project lengkap secara bertahap, seperti tampilan repository sederhana."
    >
      <div className={featureStyles.topBar}>
        <div className={featureStyles.topMeta}>
          <Badge tone="neutral">Guide mentor</Badge>
          <Badge tone="success">Struktur project lengkap</Badge>
          {dayFilter ? <Badge tone="warning">Mode Hari {dayFilter}</Badge> : null}
        </div>
        <Link href="/dashboard/mentor" className={featureStyles.backLink}>
          Kembali ke Dashboard Mentor
        </Link>
      </div>

      <p className={featureStyles.mutedText}>{project.description}</p>

      <section className={featureStyles.section}>
        <h2 className={featureStyles.sectionTitle}>{project.title}</h2>
        <div className={localStyles.projectTabs}>
          {projects.map((projectOption) => (
            <Link
              key={projectOption.id}
              href={buildExampleProjectHref({ projectId: projectOption.id })}
              className={`${localStyles.projectTab} ${projectOption.id === project.id ? localStyles.projectTabActive : ""}`}
            >
              {projectOption.title}
            </Link>
          ))}
        </div>

        <form method="get" className={localStyles.stageToolbar}>
          <input type="hidden" name="project" value={project.id} />
          {langFilter ? <input type="hidden" name="lang" value={langFilter} /> : null}
          <label htmlFor="day" className={localStyles.sidebarSub}>Step per hari:</label>
          <select id="day" name="day" defaultValue={dayFilter ? String(dayFilter) : "all"} className={localStyles.langSelect}>
            <option value="all">Semua hari (hasil akhir)</option>
            {dayOptions.map((step) => (
              <option key={step.day} value={step.day}>Hari {step.day} - {step.title.replace(/^Hari\s+\d+\s+-\s+/, "")}</option>
            ))}
          </select>
          <button type="submit" className={localStyles.copyButton}>Terapkan Step</button>
          <a href={downloadHref} className={localStyles.copyButton}>Download Template ZIP</a>
        </form>

        {currentStep ? (
          <div className={localStyles.stepCallout}>
            <p className={localStyles.stepTitle}>{currentStep.title}</p>
            <p className={localStyles.stepSummary}>{currentStep.summary}</p>
            <p className={localStyles.stepMeta}>
              Menampilkan file yang sudah diperkenalkan sampai hari ini: <strong>{visibleByDay.length}</strong> file.
            </p>
            <p className={localStyles.stepMeta}>
              Label <span className={localStyles.newTagInline}>baru</span> menandai file yang diperkenalkan tepat di hari ini.
            </p>
          </div>
        ) : (
          <div className={localStyles.stepCallout}>
            <p className={localStyles.stepTitle}>Mode hasil akhir project</p>
            <p className={localStyles.stepSummary}>Menampilkan semua file contoh project lengkap sebagai referensi final untuk mentor dan peserta.</p>
            <p className={localStyles.stepMeta}><strong>{visibleByDay.length}</strong> file tersedia untuk ditinjau atau diunduh.</p>
          </div>
        )}

        <ul className={localStyles.tips}>
          {project.learning_notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section className={localStyles.layout}>
        <aside className={localStyles.sidebar}>
          <h3 className={localStyles.sidebarTitle}>File Explorer</h3>
          <p className={localStyles.sidebarSub}>
            Klik file untuk melihat isi kode. Gunakan mode hari untuk menunjukkan progres coding bertahap kepada peserta.
          </p>
          <form method="get" className={localStyles.toolbar}>
            <input type="hidden" name="project" value={project.id} />
            {dayFilter ? <input type="hidden" name="day" value={dayFilter} /> : null}
            <label htmlFor="lang" className={localStyles.sidebarSub}>Filter:</label>
            <select id="lang" name="lang" defaultValue={langFilter ?? "all"} className={localStyles.langSelect}>
              <option value="all">Semua file</option>
              {allowedLanguages.map((language) => (
                <option key={language} value={language}>{language}</option>
              ))}
            </select>
            <button type="submit" className={localStyles.copyButton}>Terapkan</button>
          </form>
          <div className={localStyles.tree}>
            {renderTree(project.root, {
              selectedPath: selectedFile?.path ?? "",
              projectId: project.id,
              langFilter,
              dayFilter,
            })}
          </div>
        </aside>

        <div className={localStyles.viewer}>
          {selectedFile ? (
            <>
              <div className={localStyles.viewerHead}>
                <div className={localStyles.fileMeta}>
                  <p className={localStyles.filePath}>{selectedFile.path}</p>
                  <p className={localStyles.fileDesc}>
                    {selectedFile.description ?? "Contoh file untuk panduan mentor."}
                  </p>
                  <div className={localStyles.fileBadges}>
                    {typeof selectedFile.available_from_day === "number" ? (
                      <Badge tone="warning">Muncul mulai Hari {selectedFile.available_from_day}</Badge>
                    ) : null}
                  </div>
                </div>
                <div className={localStyles.toolbar}>
                  <Badge tone="neutral">{selectedFile.language}</Badge>
                  <CopyCodeButton content={selectedFile.content} />
                </div>
              </div>
              <div className={localStyles.codeWrap}>
                <pre className={localStyles.code}>
                  <code>{selectedFile.content}</code>
                </pre>
              </div>
            </>
          ) : (
            <div className={localStyles.emptyState}>Tidak ada file untuk ditampilkan pada kombinasi filter ini.</div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
