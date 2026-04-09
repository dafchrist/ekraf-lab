import Link from "next/link";
import Image from "next/image";
import { PROGRAM_SESSIONS } from "@/lib/programSchedule";
import styles from "./page.module.css";

const phaseBadgeClass = {
  Foundation: styles.foundation,
  Interactivity: styles.interactivity,
  "Modern Tools": styles.modernTools,
  "Final Project": styles.finalProject,
};

const assessmentCount = PROGRAM_SESSIONS.filter((session) => session.assessment).length;
const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function getMonthKey(date: string) {
  return date.slice(0, 7);
}

function toIsoDate(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function buildCalendarCells(monthKey: string) {
  const [yearRaw, monthRaw] = monthKey.split("-");
  const year = Number(yearRaw);
  const month = Number(monthRaw);
  const firstDate = new Date(Date.UTC(year, month - 1, 1));
  const firstDayIndexMonFirst = (firstDate.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const sessionsByDate = new Map(PROGRAM_SESSIONS.map((session) => [session.date, session]));
  const totalCells = Math.ceil((firstDayIndexMonFirst + daysInMonth) / 7) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const dayNumber = index - firstDayIndexMonFirst + 1;
    if (dayNumber < 1 || dayNumber > daysInMonth) {
      return { date: null, session: null };
    }

    const isoDate = toIsoDate(year, month, dayNumber);
    return {
      date: dayNumber,
      session: sessionsByDate.get(isoDate) ?? null,
    };
  });
}

const monthKeys = Array.from(new Set(PROGRAM_SESSIONS.map((session) => getMonthKey(session.date))));

export default function Home() {
  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <header className={styles.topBar}>
          <div className={styles.brandBlock}>
            <div className={styles.brandLogos}>
              <span className={styles.logoFrame}>
                <Image
                  src="/logo_pemkab.png"
                  alt="Logo Pemerintah Kabupaten"
                  width={46}
                  height={46}
                  className={`${styles.logo} ${styles.logoPemkab}`}
                  priority
                />
              </span>
              <span className={styles.logoFrame}>
                <Image
                  src="/logo_ekraf.png"
                  alt="Logo Ekraf"
                  width={46}
                  height={46}
                  className={`${styles.logo} ${styles.logoEkraf}`}
                  priority
                />
              </span>
            </div>
            <div className={styles.brandText}>
              <p className={styles.brand}>EKRAF LAB</p>
              <p className={styles.brandMeta}>Digital Creator Bootcamp 2026</p>
            </div>
          </div>
          <div className={styles.topActions}>
            <Link className={styles.dashboardButton} href="/dashboard">
              Dashboard
            </Link>
            <Link className={styles.loginButton} href="/login">
              Login
            </Link>
          </div>
        </header>

        <section className={styles.hero}>
          <div className={styles.heroLeft}>
            <p className={styles.kicker}>PROFESSIONAL CODING BOOTCAMP</p>
            <h1>Portal Operasional untuk Kelas Coding yang Terstruktur</h1>
            <p className={styles.heroLead}>
              Satu platform untuk absensi, materi, submission tugas, dan penilaian.
              Jadwal resmi disinkronkan ke Hari 1-16 dan dipakai sebagai source of truth sistem.
            </p>
          </div>

          <aside className={styles.heroRight}>
            <h2>Batch Snapshot</h2>
            <ul>
              <li>
                <strong>16</strong>
                <span>Pertemuan total</span>
              </li>
              <li>
                <strong>20</strong>
                <span>Maks peserta aktif</span>
              </li>
              <li>
                <strong>4</strong>
                <span>Fase pembelajaran</span>
              </li>
              <li>
                <strong>{assessmentCount}</strong>
                <span>Assessment milestone</span>
              </li>
            </ul>
          </aside>
        </section>

        <section className={styles.featureGrid}>
          <article className={styles.featureCard}>
            <h3>Absensi Terkendali</h3>
            <p>Tracking hadir/izin/alpa per sesi dengan rekap otomatis dan status 80% minimum.</p>
          </article>
          <article className={styles.featureCard}>
            <h3>Materi Per Hari</h3>
            <p>Distribusi modul konsisten dengan jadwal dan fase pembelajaran resmi.</p>
          </article>
          <article className={styles.featureCard}>
            <h3>Submission Bertahap</h3>
            <p>Fase awal upload file, fase akhir transisi GitHub + URL deployment.</p>
          </article>
          <article className={styles.featureCard}>
            <h3>Penilaian Hibrida</h3>
            <p>Kombinasi score otomatis, feedback mentor, dan aturan penalti keterlambatan.</p>
          </article>
        </section>

        <section className={styles.timelineSection}>
          <div className={styles.sectionHead}>
            <h2>Roadmap Sesi Bootcamp (Mode Kalender)</h2>
            <span>{PROGRAM_SESSIONS.length} sesi sinkron</span>
          </div>

          <div className={styles.calendarWrap}>
            {monthKeys.map((monthKey) => {
              const [yearRaw, monthRaw] = monthKey.split("-");
              const labelDate = new Date(Date.UTC(Number(yearRaw), Number(monthRaw) - 1, 1));
              const monthLabel = new Intl.DateTimeFormat("id-ID", {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
              }).format(labelDate);

              const cells = buildCalendarCells(monthKey);

              return (
                <article className={styles.monthCard} key={monthKey}>
                  <h3>{monthLabel}</h3>
                  <div className={styles.weekHeader}>
                    {weekDays.map((day) => (
                      <span key={day}>{day}</span>
                    ))}
                  </div>
                  <div className={styles.daysGrid}>
                    {cells.map((cell, index) => (
                      <div className={styles.dayCell} key={`${monthKey}-${index}`}>
                        {cell.date ? <p className={styles.dayNumber}>{cell.date}</p> : null}
                        {cell.session ? (
                          <div className={styles.tooltipAnchor} tabIndex={0}>
                            <div className={styles.daySession}>
                              <span className={phaseBadgeClass[cell.session.phase]}>
                                Hari {cell.session.day}
                              </span>
                            </div>
                            <div className={styles.tooltipPanel}>
                              <p className={styles.tooltipTitle}>{cell.session.moduleTitle}</p>
                              <p className={styles.tooltipText}>{cell.session.focus}</p>
                              <p className={styles.tooltipMeta}>Tanggal: {cell.session.date}</p>
                              <p className={styles.tooltipMeta}>Mode: {cell.session.submissionMode}</p>
                              <p className={styles.tooltipMeta}>Fase: {cell.session.phase}</p>
                              <p className={styles.tooltipMeta}>
                                Assessment: {cell.session.assessment ? "Ya" : "Tidak"}
                              </p>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
