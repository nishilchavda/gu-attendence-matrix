"use client";

import SessionMatrix from "./SessionMatrix";
import WhatIfSimulator from "./WhatIfSimulator";
import { getPresetLabel } from "@/lib/themes";

function formatAdmissionDate(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function Dashboard({
  data,
  theme,
  refreshing,
  onEditSubjects,
  onEditTheme,
  onRefresh,
  onLogout,
}) {
  const total = data.totalClasses || 0;
  const present = data.totalPresent || 0;
  const absent = Math.max(0, total - present);
  const pct = total ? (present / total) * 100 : 0;
  const isSafe = pct >= 75;
  const diff = Math.abs(pct - 75).toFixed(1);

  const ringCircumference = 257.61;
  const ringOffset = (
    ringCircumference *
    (1 - Math.min(100, Math.max(0, pct)) / 100)
  ).toFixed(2);
  const ringColor = isSafe ? "var(--am-green)" : "var(--am-red)";
  const statusLabel = pct >= 85 ? "GOOD" : isSafe ? "SAFE" : "LOW";

  const safeBunks = isSafe
    ? Math.max(0, Math.floor(present / 0.75 - total + 1e-9))
    : 0;
  const needAttend = !isSafe
    ? Math.max(0, Math.ceil((0.75 * total - present) / 0.25))
    : 0;

  const studentDisplayName =
    (data.student?.rollNo ? `#${data.student.rollNo} · ` : "") +
    (data.student?.name || "Student");

  return (
    <main className="max-w-[1280px] mx-auto px-4 pt-5 pb-12 sm:px-6 sm:pt-8 sm:pb-16">
      {/* TOP NAVBAR */}
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] p-3 sm:p-6 mb-8">
        <div>
          <h2 className="text-[1.25rem] font-bold tracking-[-0.02em] text-[var(--am-text)]">
            {studentDisplayName}
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-[0.82rem] text-[var(--am-muted)]">
              {data.student?.email}
            </span>
            {data.admissionDate ? (
              <span className="inline-block bg-[var(--am-surface-alt)] border border-[var(--am-border)] px-2 py-0.5 text-[0.7rem] font-bold text-[var(--am-text)]">
                From {formatAdmissionDate(data.admissionDate)}
              </span>
            ) : null}
            {onEditTheme ? (
              <button
                type="button"
                onClick={onEditTheme}
                className="inline-block bg-[var(--am-surface-alt)] border border-[var(--am-border)] hover:border-[var(--am-accent)] px-2 py-0.5 text-[0.7rem] font-bold text-[var(--am-text)] cursor-pointer transition-colors duration-200"
              >
                Theme: {getPresetLabel(theme?.preset)}
                {theme?.bgUrl ? " · Custom BG" : ""}
              </button>
            ) : null}
          </div>
        </div>

        <div className="w-full sm:w-[500px] flex flex-row items-stretch justify-end gap-2.5">
          {onEditSubjects ? (
            <button
              type="button"
              onClick={onEditSubjects}
              disabled={refreshing}
              className="w-full bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-none py-2 px-2 text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
            >
              Subjects ({data.subjects?.length || 0}
              {data.availableSubjects?.length
                ? `/${data.availableSubjects.length}`
                : ""}
              )
            </button>
          ) : null}
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="w-full bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-none py-2 px-2 text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
          >
            {refreshing ? "Syncing..." : "↻ Refresh"}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-none py-2 px-2 text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* TOP 4 SUMMARY CARDS */}
      <section className="grid gap-3 sm:flex sm:justify-between lg:gap-6 mb-8">
        {/* Academic Standing */}
        <div className="bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] p-5 sm:p-6 flex flex-col min-[401px]:flex-row items-center text-center min-[401px]:text-left gap-[22px]">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg
              className="block"
              viewBox="0 0 96 96"
              width="96"
              height="96"
              aria-hidden="true"
            >
              <circle
                cx="48"
                cy="48"
                r="41"
                fill="none"
                stroke="var(--am-border)"
                strokeWidth="4"
              />
              <circle
                cx="48"
                cy="48"
                r="41"
                fill="none"
                stroke={ringColor}
                strokeWidth="4"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                transform="rotate(-90 48 48)"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <strong className="text-[1.15rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--am-text)]">
                {pct.toFixed(1)}%
              </strong>
              <span
                className="text-[0.62rem] font-bold tracking-[0.08em] mt-[3px]"
                style={{ color: ringColor }}
              >
                {statusLabel}
              </span>
            </div>
          </div>

          <div>
            <div className="text-[0.68rem] font-bold text-[var(--am-muted)] tracking-[0.08em] uppercase">
              ACADEMIC STANDING
            </div>
            <h3 className="text-[1.12rem] font-bold tracking-[-0.01em] mt-1 mb-1.5 text-[var(--am-text)]">
              {isSafe ? "Safe Compliance" : "Attendance Shortage"}
            </h3>
            <p className="text-[0.8rem] text-[var(--am-muted)] leading-[1.45]">
              <strong className="text-[var(--am-text)]">
                {isSafe
                  ? `+${diff}% cushion above`
                  : `-${diff}% deficit below`}
              </strong>{" "}
              the <strong className="text-[var(--am-text)]">75.0%</strong>{" "}
              mandatory institutional eligibility requirement.
            </p>
            <span
              className={`inline-block mt-3 px-2.5 py-[5px] rounded-none text-[0.72rem] font-bold tracking-[0.02em] ${
                isSafe
                  ? "bg-[var(--am-green-bg)] text-[var(--am-green)]"
                  : "bg-[var(--am-red-bg)] text-[var(--am-red)]"
              }`}
            >
              {isSafe
                ? `Eligible for bunking ${safeBunks} lectures 😉`
                : `Attend next ${needAttend} lectures continuously 🥹`}
            </span>
          </div>
        </div>

        <div className="flex flex-row justify-between gap-3 sm:gap-6">
          {/* Total Sessions */}
          <div className="bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] p-3 sm:p-6 flex flex-col justify-between">
            <div className="flex justify-between items-center text-[0.68rem] font-bold text-[var(--am-muted)] tracking-[0.08em] uppercase">
              <span>TOTAL</span>
              <span>▤</span>
            </div>
            <div className="text-[2.1rem] font-bold tracking-[-0.03em] mt-3 mb-1 leading-none text-[var(--am-text)]">
              {total}
            </div>
            <div className="text-[0.78rem] text-[var(--am-muted)] mb-3.5">
              100% Conducted
            </div>
            <div className="h-[3px] w-full bg-[var(--am-border)] overflow-hidden">
              <i className="block h-full w-full bg-[var(--am-accent)]" />
            </div>
          </div>

          {/* Present */}
          <div className="bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] p-3 sm:p-6 flex flex-col justify-between">
            <div className="flex justify-between items-center text-[0.68rem] font-bold text-[var(--am-muted)] tracking-[0.08em] uppercase">
              <span>PRESENT</span>
              <span className="text-[var(--am-green)]">✓</span>
            </div>
            <div className="text-[2.1rem] font-bold tracking-[-0.03em] mt-3 mb-1 leading-none text-[var(--am-green)]">
              {present}
            </div>
            <div className="text-[0.78rem] text-[var(--am-muted)] mb-3.5">
              {pct.toFixed(1)}% Attended
            </div>
            <div className="h-[3px] w-full bg-[var(--am-border)] overflow-hidden">
              <i
                className="block h-full bg-[var(--am-green)]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Absent */}
          <div className="bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] p-3 sm:p-6 flex flex-col justify-between">
            <div className="flex justify-between items-center text-[0.68rem] font-bold text-[var(--am-muted)] tracking-[0.08em] uppercase">
              <span>ABSENT</span>
              <span className="text-[var(--am-red)]">✕</span>
            </div>
            <div className="text-[2.1rem] font-bold tracking-[-0.03em] mt-3 mb-1 leading-none text-[var(--am-red)]">
              {absent}
            </div>
            <div className="text-[0.78rem] text-[var(--am-muted)] mb-3.5">
              {(100 - pct).toFixed(1)}% Missed
            </div>
            <div className="h-[3px] w-full bg-[var(--am-border)] overflow-hidden">
              <i
                className="block h-full bg-[var(--am-red)]"
                style={{ width: `${100 - pct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <SessionMatrix
        subjects={data.subjects}
        totalPresent={present}
        totalClasses={total}
      />

      <WhatIfSimulator totalPresent={present} totalClasses={total} />
    </main>
  );
}
