"use client";

import { useState } from "react";

export const DEFAULT_SUBJECT_NAMES = [
  "MATHEMATICAL FOUNDATIONS",
  "OBJECT ORIENTED CONCEPTS & PROGRAMMING",
  "DATA STRUCTURES",
  "RELATIONAL DATABASE MANAGEMENT SYSTEMS",
  "INTRODUCTION TO PYTHON PROGRAMMING",
  "OBJECT ORIENTED CONCEPTS & PROGRAMMING - PRACTICAL",
  "DATA STRUCTURES - PRACTICAL",
  "RELATIONAL DATABASE MANAGEMENT SYSTEMS - PRACTICAL",
  "INTRODUCTION TO PYTHON PROGRAMMING - PRACTICAL",
];

function normalizeSubjectName(name) {
  return String(name || "")
    .toUpperCase()
    .replace(/\s*-\s*/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getDefaultSelectedKeys(subjects) {
  const defaultSet = new Set(DEFAULT_SUBJECT_NAMES.map(normalizeSubjectName));
  const matched = (subjects || [])
    .filter((s) => defaultSet.has(normalizeSubjectName(s.name)))
    .map((s) => s.key);

  if (matched.length === 0) {
    return (subjects || []).map((s) => s.key);
  }
  return matched;
}

export default function SubjectSelector({
  student,
  subjects,
  initialSelectedKeys,
  loading,
  prefetchStatus,
  error,
  canCancel,
  onConfirm,
  onCancel,
  onLogout,
}) {
  const [selectedKeys, setSelectedKeys] = useState(
    () => new Set(initialSelectedKeys || [])
  );
  const [localError, setLocalError] = useState("");

  function toggleKey(key) {
    setLocalError("");
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function selectAll() {
    setLocalError("");
    setSelectedKeys(new Set(subjects.map((s) => s.key)));
  }

  function clearAll() {
    setLocalError("");
    setSelectedKeys(new Set());
  }

  function resetDefaults() {
    setLocalError("");
    setSelectedKeys(new Set(getDefaultSelectedKeys(subjects)));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (selectedKeys.size === 0) {
      setLocalError("Select at least one subject to view your attendance.");
      return;
    }
    onConfirm(Array.from(selectedKeys));
  }

  const activeError = localError || error;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[780px] bg-[var(--am-surface)] border-2 border-[var(--am-border)] rounded-lg p-6 sm:p-8"
      >
        <div className="flex flex-wrap justify-between items-start gap-4 pb-5 border-b border-[var(--am-border)] mb-6">
          <div>
            <div className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[var(--am-muted)] mb-1">
              {student?.rollNo ? `#${student.rollNo} · ` : ""}
              {student?.name || "Student"}
            </div>
            <h1 className="text-[1.4rem] font-bold tracking-[-0.02em] text-[var(--am-text)]">
              Select Subjects for Matrix
            </h1>
            <p className="text-[0.85rem] text-[var(--am-muted)] mt-1">
              Only checked subjects are shown in the dashboard, keeping load
              times fast.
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

        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[0.76rem] font-bold uppercase tracking-[0.05em] text-[var(--am-muted)]">
              {selectedKeys.size} of {subjects.length} selected
            </span>
            {prefetchStatus === "syncing" ? (
              <span className="text-[0.74rem] font-medium text-[var(--am-muted)]">
                · Preloading in background...
              </span>
            ) : null}
            {prefetchStatus === "ready" ? (
              <span className="text-[0.74rem] font-bold text-[var(--am-green)]">
                · ✓ Ready for instant load
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resetDefaults}
              className="bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md px-3 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.04em] cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
            >
              Defaults
            </button>
            <button
              type="button"
              onClick={selectAll}
              className="bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md px-3 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.04em] cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-md px-3 py-1.5 text-[0.72rem] font-bold uppercase tracking-[0.04em] cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[52vh] overflow-y-auto pr-1 mb-6">
          {subjects.map((sub) => {
            const checked = selectedKeys.has(sub.key);
            return (
              <label
                key={sub.key}
                className={`flex items-start gap-3 p-3.5 border rounded-md cursor-pointer transition-colors duration-200 ${
                  checked
                    ? "border-[var(--am-accent)] bg-[var(--am-surface-alt)]"
                    : "border-[var(--am-border)] bg-[var(--am-surface)] hover:bg-[var(--am-surface-alt)]"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleKey(sub.key)}
                  className="mt-0.5 shrink-0"
                  style={{ accentColor: "var(--am-accent)" }}
                />
                <div className="min-w-0">
                  <span className="block text-[0.82rem] font-bold text-[var(--am-text)] leading-[1.35] break-words">
                    {sub.name}
                  </span>
                  {sub.code ? (
                    <span className="block text-[0.7rem] font-medium text-[var(--am-muted)] mt-0.5">
                      {sub.code}
                    </span>
                  ) : null}
                </div>
              </label>
            );
          })}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-[13px] px-4 bg-[var(--am-accent)] hover:bg-[var(--am-accent-hover)] text-[var(--am-accent-text)] border border-[var(--am-accent)] rounded-md text-[0.84rem] font-bold uppercase tracking-[0.06em] cursor-pointer transition-colors duration-200 disabled:opacity-55 disabled:cursor-not-allowed"
        >
          {loading
            ? `Syncing ${selectedKeys.size} selected subjects...`
            : `Next: Admission Date (${selectedKeys.size}) →`}
        </button>
      </form>
    </div>
  );
}
