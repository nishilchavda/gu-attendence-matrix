"use client";

import { useState } from "react";

export default function WhatIfSimulator({ totalPresent, totalClasses }) {
  const [attendInput, setAttendInput] = useState("0");
  const [bunkInput, setBunkInput] = useState("0");

  const attend = Math.max(0, Number(attendInput) || 0);
  const bunk = Math.max(0, Number(bunkInput) || 0);

  const nextPresent = (totalPresent || 0) + attend;
  const nextTotal = (totalClasses || 0) + attend + bunk;
  const nextPct = nextTotal ? (nextPresent / nextTotal) * 100 : 0;
  const safe = nextPct >= 75;

  return (
    <section className="bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] p-5 sm:p-6 overflow-hidden mb-8">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div>
          <strong className="text-[0.95rem] text-[var(--am-text)]">
            What-If Attendance Simulator
          </strong>
          <p className="text-[0.72rem] text-[var(--am-muted)] mt-0.5 font-medium">
            Test how attending or bunking upcoming lectures affects your 75%
            standing
          </p>
        </div>

        <div className="flex flex-row justify-between gap-4 items-center">
          <label className="text-[0.7rem] font-bold uppercase tracking-[0.06em] text-[var(--am-muted)] flex flex-col gap-1.5">
            Attend Next
            <input
              type="number"
              min={0}
              value={attendInput}
              onChange={(e) => setAttendInput(e.target.value)}
              className="w-full sm:w-24 px-2.5 py-2 border border-[var(--am-border)] rounded-none text-[0.92rem] font-bold text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:border-[var(--am-accent)] focus:bg-[var(--am-surface-alt)]"
            />
          </label>
          <label className="text-[0.7rem] font-bold uppercase tracking-[0.06em] text-[var(--am-muted)] flex flex-col gap-1.5">
            Bunk Next
            <input
              type="number"
              min={0}
              value={bunkInput}
              onChange={(e) => setBunkInput(e.target.value)}
              className="w-full sm:w-24 px-2.5 py-2 border border-[var(--am-border)] rounded-none text-[0.92rem] font-bold text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:border-[var(--am-accent)] focus:bg-[var(--am-surface-alt)]"
            />
          </label>
        </div>

        <div className="bg-[var(--am-surface-alt)] border-l-2 border-[var(--am-accent)] px-4 py-3 text-[0.84rem] text-[var(--am-text)]">
          Projected:{" "}
          <strong
            className={
              safe ? "text-[var(--am-green)]" : "text-[var(--am-red)]"
            }
          >
            {nextPct.toFixed(2)}%
          </strong>{" "}
          ({nextPresent}/{nextTotal} lectures) —{" "}
          {safe ? "✓ Eligible (≥ 75%)" : "✕ Below 75% limit"}
        </div>
      </div>
    </section>
  );
}
