"use client";

import { useEffect, useState } from "react";

const DAYS_PER_PAGE = 10;

function formatDateDisplay(iso) {
  const d = new Date(iso + "T00:00:00");
  return {
    dateStr: d.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }),
    dayStr: d.toLocaleDateString("en-US", { weekday: "long" }),
  };
}

function getStatusBadgeClass(status) {
  if (status === "P") return "bg-[var(--am-green-bg)] text-[var(--am-green)]";
  if (status === "A") return "bg-[var(--am-red-bg)] text-[var(--am-red)]";
  if (status === "CAN" || status === "PRX") {
    return "bg-[var(--am-neutral-bg)] text-[var(--am-neutral-text)] border border-[var(--am-border)]";
  }
  return "bg-transparent text-[var(--am-dash)]";
}

export default function SessionMatrix({ subjects, totalPresent, totalClasses }) {
  const [dayPage, setDayPage] = useState(0);
  const [tooltip, setTooltip] = useState(null);

  const subs = subjects || [];
  const dateSet = new Set();
  subs.forEach((sub) => (sub.logs || []).forEach((l) => dateSet.add(l.date)));
  const allDates = Array.from(dateSet).sort((a, b) => b.localeCompare(a));

  const maxPage = Math.max(0, Math.ceil(allDates.length / DAYS_PER_PAGE) - 1);

  useEffect(() => {
    setDayPage(0);
  }, [subjects]);

  useEffect(() => {
    if (!tooltip) return;
    const close = () => setTooltip(null);
    const onPointerDown = (e) => {
      if (!e.target?.closest?.("[data-topic-badge]")) {
        setTooltip(null);
      }
    };
    window.addEventListener("scroll", close, { passive: true, capture: true });
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", close, { capture: true });
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [tooltip]);

  function openTooltip(e, log, subjectName) {
    const rect = e.currentTarget.getBoundingClientRect();
    const halfMaxWidth = 135;
    const x = Math.max(
      halfMaxWidth + 12,
      Math.min(
        window.innerWidth - halfMaxWidth - 12,
        rect.left + rect.width / 2
      )
    );
    const showBelow = rect.top < 140;
    const y = showBelow ? rect.bottom + 8 : rect.top - 8;
    const { dateStr } = formatDateDisplay(log.date);

    setTooltip({
      x,
      y,
      placement: showBelow ? "bottom" : "top",
      status: log.status,
      topic: log.topic || "",
      time: log.time || "",
      isExtra: Boolean(log.isExtra),
      dateStr,
      subjectName,
    });
  }

  const safePage = Math.min(dayPage, maxPage);
  const pageDates = allDates.slice(
    safePage * DAYS_PER_PAGE,
    (safePage + 1) * DAYS_PER_PAGE
  );

  const pct = totalClasses ? (totalPresent / totalClasses) * 100 : 0;
  const isSafe = pct >= 75;
  const overallColorClass = isSafe
    ? "text-[var(--am-green)]"
    : "text-[var(--am-red)]";

  const rangeLabel = pageDates.length
    ? `Showing ${pageDates.length} days (${
        formatDateDisplay(pageDates[pageDates.length - 1]).dateStr
      } – ${formatDateDisplay(pageDates[0]).dateStr})`
    : "Subject-wise totals";

  return (
    <section className="bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] overflow-hidden mb-8">
      <div className="flex flex-wrap justify-between items-center gap-3.5 px-3 py-3 sm:px-6 border-b border-[var(--am-border)]">
        {pageDates.length > 0 ? (
          <div className="w-full flex justify-between items-center text-[0.78rem] text-[var(--am-muted)]">
            <span>{rangeLabel}</span>
            <div className="flex flex-row gap-2">
              <button
                type="button"
                onClick={() => setDayPage((p) => Math.max(0, p - 1))}
                disabled={safePage === 0}
                className="bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-none px-3.5 py-2 text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setDayPage((p) => Math.min(maxPage, p + 1))}
                disabled={safePage >= maxPage}
                className="bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-none px-3.5 py-2 text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
              >
                ›
              </button>
            </div>
          </div>
        ) : (
          <div className="text-[0.78rem] text-[var(--am-muted)]">
            {rangeLabel}
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[0.84rem]">
          <thead>
            <tr>
              <th className="sticky left-0 z-20 bg-[var(--am-surface-alt-solid)] text-left px-3 sm:px-6 py-[13px] border-b border-r border-[var(--am-border)] text-[var(--am-muted)] text-[0.7rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap">
                SUBJECT
              </th>
              {pageDates.map((iso) => {
                const { dateStr, dayStr } = formatDateDisplay(iso);
                return (
                  <th
                    key={iso}
                    className="bg-[var(--am-surface-alt)] px-3 py-[13px] border-b border-[var(--am-border)] text-center align-middle whitespace-nowrap"
                  >
                    <span className="block text-[0.75rem] font-bold text-[var(--am-text)]">
                      {dateStr}
                    </span>
                    <span className="block text-[0.68rem] font-medium text-[var(--am-muted)] mt-0.5">
                      {dayStr}
                    </span>
                  </th>
                );
              })}
              <th className="bg-[var(--am-surface-alt)] text-right pl-3 pr-5 sm:pr-6 py-[13px] border-b border-[var(--am-border)] text-[var(--am-muted)] text-[0.7rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap">
                TOTAL RATE
              </th>
            </tr>
          </thead>

          <tbody>
            {subs.map((sub, idx) => {
              const p = Number(sub.percentage || 0);
              const tagCls =
                p >= 90
                  ? "bg-[var(--am-green-bg)] text-[var(--am-green)]"
                  : p >= 75
                    ? "bg-[var(--am-neutral-bg)] text-[var(--am-text)]"
                    : "bg-[var(--am-red-bg)] text-[var(--am-red)]";
              const tagTxt = p >= 90 ? "Optimal" : p >= 75 ? "Safe" : "Warning";

              return (
                <tr key={`${sub.code || "sub"}-${idx}`} className="group">
                  <td className="sticky left-0 z-10 bg-[var(--am-surface-solid)] group-hover:bg-[var(--am-surface-alt-solid)] text-left px-3 sm:px-6 py-[13px] border-b border-r border-[var(--am-border)] min-w-[140px] max-w-[230px] whitespace-normal align-middle transition-colors duration-200">
                    <span
                      className="block text-[0.8rem] font-bold text-[var(--am-text)] leading-[1.35] break-words"
                      title={sub.name}
                    >
                      {sub.name}
                    </span>
                  </td>

                  {pageDates.map((iso) => {
                    const matches = (sub.logs || []).filter(
                      (l) => l.date === iso
                    );
                    if (!matches.length) {
                      return (
                        <td
                          key={`${idx}-${iso}`}
                          className="px-3 py-[13px] border-b border-[var(--am-border)] text-center whitespace-nowrap transition-colors duration-200 group-hover:bg-[var(--am-surface-alt)]"
                        >
                          <span className="inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] rounded-none text-[0.74rem] font-bold tracking-[0.03em] text-[var(--am-dash)]">
                            —
                          </span>
                        </td>
                      );
                    }

                    return (
                      <td
                        key={`${idx}-${iso}`}
                        className="px-3 py-[13px] border-b border-[var(--am-border)] text-center whitespace-nowrap transition-colors duration-200 group-hover:bg-[var(--am-surface-alt)]"
                      >
                        <div className="inline-flex flex-wrap gap-1 justify-center">
                          {matches.map((m, mIdx) => (
                            <button
                              key={mIdx}
                              type="button"
                              data-topic-badge="true"
                              onMouseEnter={(e) => openTooltip(e, m, sub.name)}
                              onMouseLeave={() => setTooltip(null)}
                              onFocus={(e) => openTooltip(e, m, sub.name)}
                              onBlur={() => setTooltip(null)}
                              onClick={(e) => openTooltip(e, m, sub.name)}
                              aria-label={`${sub.name} ${m.status}${m.topic ? `: ${m.topic}` : ""}${m.time ? ` (${m.time})` : ""}`}
                              className={`inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] rounded-none text-[0.74rem] font-bold tracking-[0.03em] cursor-pointer transition-colors duration-200 focus:outline-1 focus:outline-[var(--am-accent)] ${getStatusBadgeClass(
                                m.status
                              )}`}
                            >
                              {m.status}
                            </button>
                          ))}
                        </div>
                      </td>
                    );
                  })}

                  <td className="text-right pl-3 pr-5 sm:pr-6 py-[13px] border-b border-[var(--am-border)] whitespace-nowrap transition-colors duration-200 group-hover:bg-[var(--am-surface-alt)]">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <span
                        className={`text-[0.9rem] font-bold ${
                          p < 75
                            ? "text-[var(--am-red)]"
                            : "text-[var(--am-text)]"
                        }`}
                      >
                        {p.toFixed(1)}%
                      </span>
                      <span
                        className={`inline-block px-[6px] py-0.5 rounded-none text-[0.64rem] font-bold uppercase tracking-[0.04em] ${tagCls}`}
                      >
                        {tagTxt}
                      </span>
                    </div>
                    <span className="block text-[0.72rem] text-[var(--am-muted)] mt-0.5 font-medium">
                      {sub.present} / {sub.total}
                    </span>
                  </td>
                </tr>
              );
            })}

            <tr className="total-rate-row">
              <td className="sticky left-0 z-10 bg-[var(--am-surface-alt-solid)] text-left px-3 sm:px-6 py-4 border-t-2 border-t-[var(--am-border-strong)] border-b border-b-[var(--am-border)] border-r border-r-[var(--am-border)] whitespace-nowrap text-[var(--am-text)]">
                <strong>{pageDates.length ? "Daily Ratio" : "Overall"}</strong>
                <span className="block text-[0.72rem] text-[var(--am-muted)] mt-0.5 font-medium">
                  {pageDates.length ? "DAY SUMMARY" : "SEM-TO-DATE"}
                </span>
              </td>

              {pageDates.map((iso) => {
                let dayPresent = 0;
                let dayScheduled = 0;

                subs.forEach((sub) => {
                  const matches = (sub.logs || []).filter(
                    (l) => l.date === iso
                  );
                  matches.forEach((m) => {
                    if (m.status === "P") {
                      dayPresent++;
                      dayScheduled++;
                    } else if (m.status === "A") {
                      dayScheduled++;
                    }
                  });
                });

                const dayPct = dayScheduled
                  ? Math.round((dayPresent / dayScheduled) * 100)
                  : 0;

                return (
                  <td
                    key={`ratio-${iso}`}
                    className="bg-[var(--am-surface-alt)] px-3 py-4 border-t-2 border-t-[var(--am-border-strong)] border-b border-b-[var(--am-border)] text-center font-bold whitespace-nowrap"
                  >
                    {dayScheduled ? (
                      <>
                        <span className="block text-[0.88rem] font-bold text-[var(--am-text)]">
                          {dayPct}%
                        </span>
                        <span className="block text-[0.72rem] text-[var(--am-muted)] mt-0.5 font-medium">
                          {dayPresent} / {dayScheduled}
                        </span>
                      </>
                    ) : (
                      <span className="text-[var(--am-dash)]">—</span>
                    )}
                  </td>
                );
              })}

              <td className="bg-[var(--am-surface-alt)] text-right pl-3 pr-5 sm:pr-6 py-4 border-t-2 border-t-[var(--am-border-strong)] border-b border-b-[var(--am-border)] font-bold whitespace-nowrap">
                <span
                  className={`block text-[0.98rem] font-bold ${overallColorClass}`}
                >
                  {pct.toFixed(1)}%
                </span>
                <span className="block text-[0.72rem] text-[var(--am-muted)] mt-0.5 font-medium">
                  {totalPresent} / {totalClasses}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2.5 px-5 py-[18px] sm:px-6 bg-[var(--am-surface)] text-[0.75rem] text-[var(--am-muted)]">
        <div className="flex flex-wrap items-center gap-3.5">
          {/* <strong className="text-[var(--am-text)]">LEGEND:</strong> */}
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] bg-[var(--am-green-bg)] text-[var(--am-green)] text-[0.74rem] font-bold">
              P
            </span>{" "}
            Present
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] bg-[var(--am-red-bg)] text-[var(--am-red)] text-[0.74rem] font-bold">
              A
            </span>{" "}
            Absent
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] text-[var(--am-dash)] text-[0.74rem] font-bold">
              —
            </span>{" "}
            Not Scheduled
          </span>
        </div>
      </div>

      {tooltip ? (
        <div
          role="tooltip"
          className="fixed z-50 pointer-events-none w-max max-w-[260px] bg-[var(--am-surface-solid)] border-2 border-[var(--am-accent)] px-3.5 py-2.5 text-left"
          style={{
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`,
            transform:
              tooltip.placement === "top"
                ? "translate(-50%, -100%)"
                : "translate(-50%, 0)",
          }}
        >
          <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-[var(--am-border)]">
            <span
              className={`text-[0.66rem] font-bold uppercase tracking-[0.06em] ${
                tooltip.status === "P"
                  ? "text-[var(--am-green)]"
                  : tooltip.status === "A"
                    ? "text-[var(--am-red)]"
                    : "text-[var(--am-neutral-text)]"
              }`}
            >
              {tooltip.status === "P"
                ? "Present"
                : tooltip.status === "A"
                  ? "Absent"
                  : tooltip.status}
              {tooltip.isExtra ? " · Extra" : ""}
            </span>
            <span className="text-[0.66rem] font-medium text-[var(--am-muted)]">
              {tooltip.dateStr}
            </span>
          </div>
          <div className="text-[0.64rem] font-bold uppercase tracking-[0.06em] text-[var(--am-muted)]">
            Topic
          </div>
          <p
            className={`text-[0.8rem] leading-[1.35] mt-0.5 whitespace-normal break-words ${
              tooltip.topic
                ? "font-bold text-[var(--am-text)]"
                : "font-medium text-[var(--am-muted)]"
            }`}
          >
            {tooltip.topic || "No topic recorded"}
          </p>
          {tooltip.time ? (
            <div className="pt-2 mt-2 border-t border-[var(--am-border)] flex items-center justify-between gap-3">
              <span className="text-[0.64rem] font-bold uppercase tracking-[0.06em] text-[var(--am-muted)]">
                Time
              </span>
              <span className="text-[0.74rem] font-bold text-[var(--am-text)] whitespace-nowrap">
                {tooltip.time}
              </span>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
