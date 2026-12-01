"use client";

import { useState } from "react";

function StepperField({ id, label, value, onChange }) {
  const numeric = Math.max(0, Math.floor(Number(value) || 0));

  function step(delta) {
    onChange(String(Math.max(0, numeric + delta)));
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-[0.7rem] font-bold uppercase tracking-[0.06em] text-[var(--am-muted)]"
      >
        {label}
      </label>
      <div className="inline-flex items-stretch">
        <button
          type="button"
          onClick={() => step(-1)}
          disabled={numeric <= 0}
          aria-label={`Decrease ${label}`}
          className="w-9 h-10 flex items-center justify-center border border-[var(--am-border)] bg-[var(--am-surface)] text-[var(--am-text)] text-[1rem] font-bold rounded-l-md cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
        >
          −
        </button>
        <input
          id={id}
          type="number"
          min={0}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-14 sm:w-16 px-1.5 py-2 border-y border-[var(--am-border)] rounded-none text-center text-[0.92rem] font-bold text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:bg-[var(--am-surface-alt)] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button
          type="button"
          onClick={() => step(1)}
          aria-label={`Increase ${label}`}
          className="w-9 h-10 flex items-center justify-center border border-[var(--am-border)] bg-[var(--am-surface)] text-[var(--am-text)] text-[1rem] font-bold rounded-r-md cursor-pointer transition-colors duration-200 hover:bg-[var(--am-accent)] hover:text-[var(--am-accent-text)] hover:border-[var(--am-accent)]"
        >
          +
        </button>
      </div>
    </div>
  );
}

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
    <section className="bg-[var(--am-surface)] border-2 border-[var(--am-border)] rounded-lg p-5 sm:p-6 overflow-hidden mb-3 sm:mb-6">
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

        <div className="w-full sm:w-auto flex flex-wrap justify-between sm:justify-start gap-4 items-center">
          <StepperField
            id="sim-attend"
            label="Attend Next"
            value={attendInput}
            onChange={setAttendInput}
          />
          <StepperField
            id="sim-bunk"
            label="Bunk Next"
            value={bunkInput}
            onChange={setBunkInput}
          />
        </div>

        <div className="w-full sm:w-auto bg-[var(--am-surface-alt)] border-l-2 border-[var(--am-accent)] rounded-md px-4 py-3 flex items-center justify-between sm:justify-start gap-4 text-[var(--am-text)]">
          <strong
            className={`text-[1.75rem] font-bold tracking-[-0.03em] leading-none shrink-0 ${
              safe ? "text-[var(--am-green)]" : "text-[var(--am-red)]"
            }`}
          >
            {nextPct.toFixed(2)}%
          </strong>
          <div className="flex flex-col leading-snug">
            <span className="text-[0.92rem] font-bold text-[var(--am-text)]">
              ({nextPresent}/{nextTotal} lectures)
            </span>
            <span
              className={`text-[0.82rem] font-semibold mt-0.5 ${
                safe ? "text-[var(--am-green)]" : "text-[var(--am-red)]"
              }`}
            >
              {safe ? "✓ Eligible (≥ 75%)" : "✕ Below 75% limit"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
