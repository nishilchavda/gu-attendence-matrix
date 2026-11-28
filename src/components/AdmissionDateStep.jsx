"use client";

import { useState } from "react";

function formatShortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export default function AdmissionDateStep({
  student,
  initialDate,
  selectedCount,
  loading,
  prefetchStatus,
  error,
  canCancel,
  onBackToSubjects,
  onConfirm,
  onCancel,
  onLogout,
}) {
  const [dateValue, setDateValue] = useState(initialDate || "");
  const todayIso = new Date(Date.now() + 5.5 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  function handleSubmit(e) {
    e.preventDefault();
    onConfirm(dateValue.trim());
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[460px] bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] p-6 sm:p-8"
      >
        <div className="flex flex-wrap justify-between items-start gap-4 pb-5 border-b border-[var(--am-border)] mb-6">
          <div>
            <div className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[var(--am-muted)] mb-1">
              {student?.rollNo ? `#${student.rollNo} · ` : ""}
              {student?.name || "Student"}
            </div>
            <h1 className="text-[1.4rem] font-bold tracking-[-0.02em] text-[var(--am-text)]">
              Admission Date
            </h1>
            <p className="text-[0.85rem] text-[var(--am-muted)] mt-1 leading-[1.45]">
              Joined late? Set your admission date to count attendance from that
              day onward, or leave blank for full semester totals.
            </p>
          </div>

          <button
            type="button"
            onClick={canCancel ? onCancel : onLogout}
            className="bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-none px-3.5 py-2 text-[0.74rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
          >
            {canCancel ? "Back" : "Sign Out"}
          </button>
        </div>

        {error ? (
          <div className="bg-[var(--am-red-bg)] text-[var(--am-red)] border-t-2 border-[var(--am-red)] text-[0.82rem] font-semibold px-3.5 py-3 mb-5">
            {error}
          </div>
        ) : null}

        <div className="mb-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <label
              htmlFor="admissionDateInput"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[var(--am-text)]"
            >
              Count Attendance From (Optional)
            </label>
            {dateValue ? (
              <button
                type="button"
                onClick={() => setDateValue("")}
                className="bg-transparent border-0 text-[var(--am-muted)] hover:text-[var(--am-text)] text-[0.7rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200"
              >
                Clear (Full Semester)
              </button>
            ) : null}
          </div>

          <input
            type="date"
            id="admissionDateInput"
            value={dateValue}
            max={todayIso}
            onChange={(e) => setDateValue(e.target.value)}
            className="w-full px-3.5 py-3 border border-[var(--am-border)] rounded-none text-[0.92rem] text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:border-[var(--am-accent)] focus:bg-[var(--am-surface-alt)]"
          />

          <p className="text-[0.76rem] text-[var(--am-muted)] mt-2 leading-[1.4]">
            {dateValue
              ? `Sessions before ${formatShortDate(dateValue)} will be excluded from your matrix and percentage.`
              : "No admission date set — counting all conducted sessions this semester."}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.74rem] text-[var(--am-muted)] mb-6 pb-4 border-b border-[var(--am-border)]">
          <span className="font-bold uppercase tracking-[0.04em]">
            {selectedCount} subjects selected
          </span>
          {prefetchStatus === "syncing" ? (
            <span>Preloading in background...</span>
          ) : prefetchStatus === "ready" ? (
            <span className="font-bold text-[var(--am-green)]">
              ✓ Ready for instant load
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-[13px] px-4 bg-[var(--am-accent)] hover:bg-[var(--am-accent-hover)] text-[var(--am-accent-text)] border border-[var(--am-accent)] rounded-none text-[0.84rem] font-bold uppercase tracking-[0.06em] cursor-pointer transition-colors duration-200 disabled:opacity-55 disabled:cursor-not-allowed"
          >
            {dateValue
              ? `Next: Theme (From ${formatShortDate(dateValue)}) →`
              : "Next: Theme & Background →"}
          </button>

          <button
            type="button"
            onClick={onBackToSubjects}
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-none text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
          >
            ← Change Subjects
          </button>
        </div>
      </form>
    </div>
  );
}
