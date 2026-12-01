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
  initialMedicalLeaves,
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
  const [leaves, setLeaves] = useState(() =>
    Array.isArray(initialMedicalLeaves) && initialMedicalLeaves.length > 0
      ? initialMedicalLeaves.map((l) => ({
          from: l.from || "",
          to: l.to || "",
        }))
      : []
  );
  const [localError, setLocalError] = useState("");

  const todayIso = new Date(Date.now() + 5.5 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  function addLeaveRow() {
    setLocalError("");
    setLeaves((prev) => [...prev, { from: "", to: "" }]);
  }

  function updateLeaveRow(index, field, value) {
    setLocalError("");
    setLeaves((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, [field]: value } : row))
    );
  }

  function removeLeaveRow(index) {
    setLocalError("");
    setLeaves((prev) => prev.filter((_, idx) => idx !== index));
  }

  function handleSubmit(e) {
    e.preventDefault();

    const validLeaves = [];
    for (let i = 0; i < leaves.length; i++) {
      const from = (leaves[i].from || "").trim();
      const to = (leaves[i].to || "").trim();
      if (!from && !to) continue;
      if (!from || !to) {
        setLocalError(
          `Please select both From and To dates for Medical Leave #${i + 1}.`
        );
        return;
      }
      if (from > to) {
        setLocalError(
          `Medical Leave #${i + 1}: "From" date cannot be after "To" date.`
        );
        return;
      }
      validLeaves.push({ from, to });
    }

    onConfirm(dateValue.trim(), validLeaves);
  }

  const activeError = localError || error;
  const activeLeaveCount = leaves.filter((l) => l.from && l.to).length;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[520px] bg-[var(--am-surface)] border-2 border-[var(--am-border)] rounded-lg p-6 sm:p-8"
      >
        <div className="flex flex-wrap justify-between items-start gap-4 pb-5 border-b border-[var(--am-border)] mb-6">
          <div>
            <div className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[var(--am-muted)] mb-1">
              {student?.rollNo ? `#${student.rollNo} · ` : ""}
              {student?.name || "Student"}
            </div>
            <h1 className="text-[1.4rem] font-bold tracking-[-0.02em] text-[var(--am-text)]">
              Admission & Medical Leave
            </h1>
            <p className="text-[0.85rem] text-[var(--am-muted)] mt-1 leading-[1.45]">
              Set a late admission date or add medical leave periods to count
              those absences as present.
            </p>
          </div>

          <button
            type="button"
            onClick={canCancel ? onCancel : onLogout}
            className="bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md px-3.5 py-2 text-[0.74rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
          >
            {canCancel ? "Back" : "Sign Out"}
          </button>
        </div>

        {activeError ? (
          <div className="bg-[var(--am-red-bg)] text-[var(--am-red)] border-t-2 border-[var(--am-red)] rounded-md text-[0.82rem] font-semibold px-3.5 py-3 mb-5">
            {activeError}
          </div>
        ) : null}

        {/* ADMISSION DATE */}
        <div className="mb-5">
          <div className="flex items-center justify-between gap-2 mb-2">
            <label
              htmlFor="admissionDateInput"
              className="block text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[var(--am-text)]"
            >
              Admission Date (Optional)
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
            onChange={(e) => {
              setLocalError("");
              setDateValue(e.target.value);
            }}
            className="w-full px-3.5 py-3 border border-[var(--am-border)] rounded-md text-[0.92rem] text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:border-[var(--am-accent)] focus:bg-[var(--am-surface-alt)]"
          />

          <p className="text-[0.76rem] text-[var(--am-muted)] mt-2 leading-[1.4]">
            {dateValue
              ? `Sessions before ${formatShortDate(dateValue)} will be excluded from your matrix and percentage.`
              : "No admission date set — counting all conducted sessions this semester."}
          </p>
        </div>

        {/* MEDICAL LEAVE */}
        <div className="pt-5 border-t border-[var(--am-border)] mb-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div>
              <span className="block text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[var(--am-text)]">
                Medical Leave (Optional)
              </span>
              <span className="block text-[0.74rem] text-[var(--am-muted)] mt-0.5">
                Absences between From & To dates will be counted as Present.
              </span>
            </div>

            <button
              type="button"
              onClick={addLeaveRow}
              title="Add medical leave range"
              aria-label="Add medical leave range"
              className="w-9 h-9 shrink-0 inline-flex items-center justify-center bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md text-[1.1rem] font-bold cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
            >
              +
            </button>
          </div>

          {leaves.length > 0 ? (
            <div className="flex flex-col gap-3 max-h-[30vh] overflow-y-auto pr-0.5">
              {leaves.map((leave, idx) => (
                <div
                  key={idx}
                  className="bg-[var(--am-surface-alt)] border border-[var(--am-border)] rounded-md p-3"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[0.68rem] font-bold uppercase tracking-[0.06em] text-[var(--am-muted)]">
                      Medical Leave #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeLeaveRow(idx)}
                      aria-label={`Remove Medical Leave #${idx + 1}`}
                      className="bg-transparent border-0 text-[var(--am-muted)] hover:text-[var(--am-red)] text-[0.72rem] font-bold uppercase tracking-[0.04em] cursor-pointer transition-colors duration-200"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label className="flex flex-col gap-1 text-[0.68rem] font-bold uppercase tracking-[0.05em] text-[var(--am-muted)]">
                      From Date
                      <input
                        type="date"
                        value={leave.from}
                        max={todayIso}
                        onChange={(e) =>
                          updateLeaveRow(idx, "from", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-[var(--am-border)] rounded-md text-[0.86rem] font-medium text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:border-[var(--am-accent)]"
                      />
                    </label>
                    <label className="flex flex-col gap-1 text-[0.68rem] font-bold uppercase tracking-[0.05em] text-[var(--am-muted)]">
                      To Date
                      <input
                        type="date"
                        value={leave.to}
                        min={leave.from || undefined}
                        max={todayIso}
                        onChange={(e) =>
                          updateLeaveRow(idx, "to", e.target.value)
                        }
                        className="w-full px-3 py-2 border border-[var(--am-border)] rounded-md text-[0.86rem] font-medium text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:border-[var(--am-accent)]"
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[0.75rem] text-[var(--am-muted)]">
              No medical leave added. Click <strong>+</strong> to add a date
              range.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.74rem] text-[var(--am-muted)] mb-6 pb-4 border-b border-[var(--am-border)]">
          <span className="font-bold uppercase tracking-[0.04em]">
            {selectedCount} subjects
            {activeLeaveCount > 0 ? ` · ${activeLeaveCount} medical leave` : ""}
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
            className="w-full py-[13px] px-4 bg-[var(--am-accent)] hover:bg-[var(--am-accent-hover)] text-[var(--am-accent-text)] border border-[var(--am-accent)] rounded-md text-[0.84rem] font-bold uppercase tracking-[0.06em] cursor-pointer transition-colors duration-200 disabled:opacity-55 disabled:cursor-not-allowed"
          >
            {dateValue
              ? `Next: Theme (From ${formatShortDate(dateValue)}) →`
              : "Next: Select Theme →"}
          </button>

          <button
            type="button"
            onClick={onBackToSubjects}
            disabled={loading}
            className="w-full py-2.5 px-4 bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
          >
            ← Change Subjects
          </button>
        </div>
      </form>
    </div>
  );
}
