"use client";

import { useEffect, useState } from "react";
import SessionMatrix from "./SessionMatrix";
import WhatIfSimulator from "./WhatIfSimulator";
import { getPresetLabel } from "@/lib/themes";

function RefreshIcon({ spinning }) {
  return (
    <svg
      className={spinning ? "animate-spin" : ""}
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <polyline points="21 3 21 9 15 9" />
    </svg>
  );
}

function SubjectsIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function ThemeIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
      <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
      <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
      <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
      <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
    </svg>
  );
}

function SignOutIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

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
  const [confirmSignOut, setConfirmSignOut] = useState(false);

  useEffect(() => {
    if (!confirmSignOut) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setConfirmSignOut(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmSignOut]);

  const total = data.totalClasses || 0;
  const present = data.totalPresent || 0;
  const absent = Math.max(0, total - present);
  const pct = total ? (present / total) * 100 : 0;
  const isSafe = pct >= 75;
  const diff = Math.abs(pct - 75).toFixed(2);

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
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-[var(--am-surface)] border-2 border-[var(--am-border)] rounded-lg p-3 sm:p-6 mb-3 sm:mb-6">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-2 sm:block">
            <h2 className="text-[1.2rem] sm:text-[1.25rem] font-bold tracking-[-0.02em] text-[var(--am-text)] truncate min-w-0">
              {studentDisplayName}
            </h2>

            {/* MOBILE ICON BAR: Refresh, Subjects, Theme, Sign Out */}
            <div className="flex sm:hidden items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                title={refreshing ? "Syncing..." : "Refresh attendance"}
                aria-label={refreshing ? "Syncing..." : "Refresh attendance"}
                className="w-9 h-9 flex items-center justify-center bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
              >
                <RefreshIcon spinning={refreshing} />
              </button>
              {onEditSubjects ? (
                <button
                  type="button"
                  onClick={onEditSubjects}
                  disabled={refreshing}
                  title={`Subjects (${data.subjects?.length || 0}${
                    data.availableSubjects?.length
                      ? `/${data.availableSubjects.length}`
                      : ""
                  })`}
                  aria-label="Select subjects"
                  className="w-9 h-9 flex items-center justify-center bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
                >
                  <SubjectsIcon />
                </button>
              ) : null}
              {onEditTheme ? (
                <button
                  type="button"
                  onClick={onEditTheme}
                  title={`Theme: ${getPresetLabel(theme?.preset)}`}
                  aria-label={`Change theme (current: ${getPresetLabel(theme?.preset)})`}
                  className="w-9 h-9 flex items-center justify-center bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
                >
                  <ThemeIcon />
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setConfirmSignOut(true)}
                title="Sign Out"
                aria-label="Sign Out"
                className="w-9 h-9 flex items-center justify-center bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
              >
                <SignOutIcon />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-[0.82rem] text-[var(--am-muted)]">
              {data.student?.email}
            </span>
            {data.admissionDate ? (
              <span className="inline-block bg-[var(--am-surface-alt)] border border-[var(--am-border)] rounded px-2 py-0.5 text-[0.7rem] font-bold text-[var(--am-text)]">
                From {formatAdmissionDate(data.admissionDate)}
              </span>
            ) : null}
            {data.medicalLeaves?.length > 0 ? (
              <>
                <span className="inline-block bg-[var(--am-green-bg)] rounded px-2 py-0.5 text-[0.7rem] font-bold text-[var(--am-green)]">
                  {data.medicalLeaves.length === 1
                    ? `Medical Leave: ${formatAdmissionDate(data.medicalLeaves[0].from)} – ${formatAdmissionDate(data.medicalLeaves[0].to)}`
                    : `Medical Leaves (${data.medicalLeaves.length})`}
                </span>
                <span className="inline-block bg-[var(--am-surface-alt)] border border-[var(--am-border)] rounded px-2 py-0.5 text-[0.7rem] font-bold text-[var(--am-green)]">
                  +{data.medicalLeavePresentCount || 0}{" "}
                  {(data.medicalLeavePresentCount || 0) === 1
                    ? "Lecture"
                    : "Lectures"}{" "}
                  Present
                </span>
              </>
            ) : null}
          </div>
        </div>

        {/* DESKTOP CONTROLS */}
        <div className="hidden sm:flex flex-row items-stretch justify-end gap-2">
          {onEditTheme ? (
            <button
              type="button"
              onClick={onEditTheme}
              disabled={refreshing}
              className="inline-flex items-center gap-2 bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md py-2 px-3.5 text-[0.76rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
            >
              <span
                className="w-2.5 h-2.5 shrink-0 inline-block rounded-sm bg-[var(--am-accent)] border border-[var(--am-border)]"
                aria-hidden="true"
              />
              Theme: {getPresetLabel(theme?.preset)}
            </button>
          ) : null}
          {onEditSubjects ? (
            <button
              type="button"
              onClick={onEditSubjects}
              disabled={refreshing}
              className="bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md py-2 px-3.5 text-[0.76rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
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
            title={refreshing ? "Syncing..." : "Refresh attendance"}
            aria-label={refreshing ? "Syncing..." : "Refresh attendance"}
            className="w-10 h-10 shrink-0 flex items-center justify-center bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
          >
            <RefreshIcon spinning={refreshing} />
          </button>
          <button
            type="button"
            onClick={() => setConfirmSignOut(true)}
            title="Sign Out"
            aria-label="Sign Out"
            className="w-10 h-10 shrink-0 flex items-center justify-center bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
          >
            <SignOutIcon />
          </button>
        </div>
      </header>

      {/* TOP 4 SUMMARY CARDS */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-3 sm:gap-6 mb-3 sm:mb-6">
        {/* Academic Standing */}
        <div className="bg-[var(--am-surface)] border-2 border-[var(--am-border)] rounded-lg p-4 sm:p-6 flex flex-row items-center text-left gap-4 sm:gap-[22px]">
          <div className="relative w-[84px] h-[84px] sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
            <svg
              className="block w-full h-full"
              viewBox="0 0 96 96"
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
              <strong className="text-[0.98rem] sm:text-[1.06rem] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--am-text)]">
                {pct.toFixed(2)}%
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
              the <strong className="text-[var(--am-text)]">75.0%</strong>
            </p>
            <span
              className={`inline-block mt-3 px-2.5 py-[5px] rounded text-[0.72rem] font-bold tracking-[0.02em] ${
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

        <div className="grid grid-cols-3 gap-3 sm:gap-6">
          {/* Total Sessions */}
          <div className="bg-[var(--am-surface)] border-2 border-[var(--am-border)] rounded-lg p-3 sm:p-6 flex flex-col justify-between">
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
            <div className="h-[3px] w-full bg-[var(--am-border)] rounded-full overflow-hidden">
              <i className="block h-full w-full bg-[var(--am-accent)] rounded-full" />
            </div>
          </div>

          {/* Present */}
          <div className="bg-[var(--am-surface)] border-2 border-[var(--am-border)] rounded-lg p-3 sm:p-6 flex flex-col justify-between">
            <div className="flex justify-between items-center text-[0.68rem] font-bold text-[var(--am-muted)] tracking-[0.08em] uppercase">
              <span>PRESENT</span>
              <span className="text-[var(--am-green)]">✓</span>
            </div>
            <div className="text-[2.1rem] font-bold tracking-[-0.03em] mt-3 mb-1 leading-none text-[var(--am-green)]">
              {present}
            </div>
            <div className="text-[0.78rem] text-[var(--am-muted)] mb-3.5">
              {pct.toFixed(2)}% Attended
            </div>
            <div className="h-[3px] w-full bg-[var(--am-border)] rounded-full overflow-hidden">
              <i
                className="block h-full bg-[var(--am-green)] rounded-full"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* Absent */}
          <div className="bg-[var(--am-surface)] border-2 border-[var(--am-border)] rounded-lg p-3 sm:p-6 flex flex-col justify-between">
            <div className="flex justify-between items-center text-[0.68rem] font-bold text-[var(--am-muted)] tracking-[0.08em] uppercase">
              <span>ABSENT</span>
              <span className="text-[var(--am-red)]">✕</span>
            </div>
            <div className="text-[2.1rem] font-bold tracking-[-0.03em] mt-3 mb-1 leading-none text-[var(--am-red)]">
              {absent}
            </div>
            <div className="text-[0.78rem] text-[var(--am-muted)] mb-3.5">
              {(100 - pct).toFixed(2)}% Missed
            </div>
            <div className="h-[3px] w-full bg-[var(--am-border)] rounded-full overflow-hidden">
              <i
                className="block h-full bg-[var(--am-red)] rounded-full"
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

      {confirmSignOut ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/50"
          onClick={() => setConfirmSignOut(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="signout-dialog-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[360px] bg-[var(--am-surface)] border-2 border-[var(--am-accent)] rounded-lg p-6"
          >
            <div className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[var(--am-muted)] mb-1">
              CONFIRMATION
            </div>
            <h3
              id="signout-dialog-title"
              className="text-[1.15rem] font-bold tracking-[-0.01em] text-[var(--am-text)]"
            >
              Sign out of your session?
            </h3>
            <p className="text-[0.82rem] text-[var(--am-muted)] mt-1.5 mb-6 leading-[1.45]">
              You will need to sign in again with your college portal email and
              password.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmSignOut(false)}
                className="py-2.5 px-4 bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md text-[0.78rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:bg-[var(--am-surface-alt)] hover:border-[var(--am-accent)]"
              >
                No
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmSignOut(false);
                  onLogout();
                }}
                className="py-2.5 px-4 bg-[#dc2626] hover:bg-[#b91c1c] text-white border border-[#dc2626] rounded-md text-[0.78rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
