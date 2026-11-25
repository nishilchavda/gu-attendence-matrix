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
  if (status === "P") return "bg-[#dcfce7] text-[#15803d]";
  if (status === "A") return "bg-[#fee2e2] text-[#dc2626]";
  if (status === "CAN" || status === "PRX") {
    return "bg-[#f0f0f0] text-[#404040] border border-[#e5e5e5]";
  }
  return "bg-transparent text-[#b3b3b3]";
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
    const showBelow = rect.top < 110;
    const y = showBelow ? rect.bottom + 8 : rect.top - 8;
    const { dateStr } = formatDateDisplay(log.date);

    setTooltip({
      x,
      y,
      placement: showBelow ? "bottom" : "top",
      status: log.status,
      topic: log.topic || "",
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
  const overallColorClass = isSafe ? "text-[#15803d]" : "text-[#dc2626]";

  const rangeLabel = pageDates.length
    ? `Showing ${pageDates.length} days (${
        formatDateDisplay(pageDates[pageDates.length - 1]).dateStr
      } – ${formatDateDisplay(pageDates[0]).dateStr})`
    : "Subject-wise totals";

  return (
    <section className="bg-white border-2 border-[#e5e5e5] overflow-hidden mb-8">
      <div className="flex flex-wrap justify-between items-center gap-3.5 px-3 py-3 sm:px-6 border-b border-[#e5e5e5]">

        {pageDates.length > 0 ? (
          <div className="w-full flex justify-between items-center text-[0.78rem] text-[#666666]">
            <span>{rangeLabel}</span>
            <div className="flex flex-row gap-2">
              <button
              type="button"
              onClick={() => setDayPage((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
              className="bg-white text-[#111111] border border-[#e5e5e5] rounded-none px-3.5 py-2 text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:enabled:bg-[#111111] hover:enabled:text-white hover:enabled:border-[#111111] disabled:opacity-35 disabled:cursor-not-allowed"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => setDayPage((p) => Math.min(maxPage, p + 1))}
              disabled={safePage >= maxPage}
              className="bg-white text-[#111111] border border-[#e5e5e5] rounded-none px-3.5 py-2 text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:enabled:bg-[#111111] hover:enabled:text-white hover:enabled:border-[#111111] disabled:opacity-35 disabled:cursor-not-allowed"
            >
              ›
            </button>
            </div>
          </div>
        ) : null}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[0.84rem]">
          <thead>
            <tr>
              <th className="sticky left-0 z-20 bg-[#f7f7f7] text-left px-3 sm:px-6 py-[13px] border-b border-r border-[#e5e5e5] text-[#666666] text-[0.7rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap">
                SUBJECT
              </th>
              {pageDates.map((iso) => {
                const { dateStr, dayStr } = formatDateDisplay(iso);
                return (
                  <th
                    key={iso}
                    className="bg-[#f7f7f7] px-3 py-[13px] border-b border-[#e5e5e5] text-center align-middle whitespace-nowrap"
                  >
                    <span className="block text-[0.75rem] font-bold text-[#111111]">
                      {dateStr}
                    </span>
                    <span className="block text-[0.68rem] font-medium text-[#666666] mt-0.5">
                      {dayStr}
                    </span>
                  </th>
                );
              })}
              <th className="bg-[#f7f7f7] text-right pl-3 pr-5 sm:pr-6 py-[13px] border-b border-[#e5e5e5] text-[#666666] text-[0.7rem] font-bold uppercase tracking-[0.05em] whitespace-nowrap">
                TOTAL RATE
              </th>
            </tr>
          </thead>

          <tbody>
            {subs.map((sub, idx) => {
              const p = Number(sub.percentage || 0);
              const tagCls =
                p >= 90
                  ? "bg-[#dcfce7] text-[#15803d]"
                  : p >= 75
                    ? "bg-[#f0f0f0] text-[#111111]"
                    : "bg-[#fee2e2] text-[#dc2626]";
              const tagTxt = p >= 90 ? "Optimal" : p >= 75 ? "Safe" : "Warning";

              return (
                <tr key={`${sub.code || "sub"}-${idx}`} className="group">
                  <td className="sticky left-0 z-10 bg-white group-hover:bg-[#f7f7f7] text-left px-3 sm:px-6 py-[13px] border-b border-r border-[#e5e5e5] min-w-[140px] max-w-[230px] whitespace-normal align-middle transition-colors duration-200">
                    <span
                      className="block text-[0.8rem] font-bold text-[#111111] leading-[1.35] break-words"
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
                          className="px-3 py-[13px] border-b border-[#e5e5e5] text-center whitespace-nowrap transition-colors duration-200 group-hover:bg-[#f7f7f7]"
                        >
                          <span className="inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] rounded-none text-[0.74rem] font-bold tracking-[0.03em] text-[#b3b3b3]">
                            —
                          </span>
                        </td>
                      );
                    }

                    return (
                      <td
                        key={`${idx}-${iso}`}
                        className="px-3 py-[13px] border-b border-[#e5e5e5] text-center whitespace-nowrap transition-colors duration-200 group-hover:bg-[#f7f7f7]"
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
                              aria-label={`${sub.name} ${m.status}${m.topic ? `: ${m.topic}` : ""}`}
                              className={`inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] rounded-none text-[0.74rem] font-bold tracking-[0.03em] cursor-pointer transition-colors duration-200 focus:outline-1 focus:outline-[#111111] ${getStatusBadgeClass(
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

                  <td className="text-right pl-3 pr-5 sm:pr-6 py-[13px] border-b border-[#e5e5e5] whitespace-nowrap transition-colors duration-200 group-hover:bg-[#f7f7f7]">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <span
                        className={`text-[0.9rem] font-bold ${
                          p < 75 ? "text-[#dc2626]" : "text-[#111111]"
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
                    <span className="block text-[0.72rem] text-[#666666] mt-0.5 font-medium">
                      {sub.present} / {sub.total}
                    </span>
                  </td>
                </tr>
              );
            })}

            <tr className="total-rate-row">
              <td className="sticky left-0 z-10 bg-[#f7f7f7] text-left px-3 sm:px-6 py-4 border-t-2 border-t-[#666666] border-b border-b-[#e5e5e5] border-r border-r-[#e5e5e5] whitespace-nowrap">
                <strong>{pageDates.length ? "Daily Ratio" : "Overall"}</strong>
                <span className="block text-[0.72rem] text-[#666666] mt-0.5 font-medium">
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
                    className="bg-[#f7f7f7] px-3 py-4 border-t-2 border-t-[#666666] border-b border-b-[#e5e5e5] text-center font-bold whitespace-nowrap"
                  >
                    {dayScheduled ? (
                      <>
                        <span className="block text-[0.88rem] font-bold text-[#111111]">
                          {dayPct}%
                        </span>
                        <span className="block text-[0.72rem] text-[#666666] mt-0.5 font-medium">
                          {dayPresent} / {dayScheduled}
                        </span>
                      </>
                    ) : (
                      <span className="text-[#b3b3b3]">—</span>
                    )}
                  </td>
                );
              })}

              <td className="bg-[#f7f7f7] text-right pl-3 pr-5 sm:pr-6 py-4 border-t-2 border-t-[#666666] border-b border-b-[#e5e5e5] font-bold whitespace-nowrap">
                <span className={`block text-[0.98rem] font-bold ${overallColorClass}`}>
                  {pct.toFixed(1)}%
                </span>
                <span className="block text-[0.72rem] text-[#666666] mt-0.5 font-medium">
                  {totalPresent} / {totalClasses}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2.5 px-5 py-[18px] sm:px-6 bg-white text-[0.75rem] text-[#666666]">
        <div className="flex flex-wrap items-center gap-3.5">
          {/* <strong className="text-[#111111]">LEGEND:</strong> */}
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] bg-[#dcfce7] text-[#15803d] text-[0.74rem] font-bold">
              P
            </span>{" "}
            Present
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] bg-[#fee2e2] text-[#dc2626] text-[0.74rem] font-bold">
              A
            </span>{" "}
            Absent
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center justify-center min-w-[30px] h-[26px] px-[7px] text-[#b3b3b3] text-[0.74rem] font-bold">
              —
            </span>{" "}
            Not Scheduled
          </span>
        </div>
      </div>

      {tooltip ? (
        <div
          role="tooltip"
          className="fixed z-50 pointer-events-none w-max max-w-[260px] bg-white border-2 border-[#111111] px-3.5 py-2.5 text-left"
          style={{
            left: `${tooltip.x}px`,
            top: `${tooltip.y}px`,
            transform:
              tooltip.placement === "top"
                ? "translate(-50%, -100%)"
                : "translate(-50%, 0)",
          }}
        >
          <div className="flex items-center justify-between gap-3 pb-1.5 mb-1.5 border-b border-[#e5e5e5]">
            <span
              className={`text-[0.66rem] font-bold uppercase tracking-[0.06em] ${
                tooltip.status === "P"
                  ? "text-[#15803d]"
                  : tooltip.status === "A"
                    ? "text-[#dc2626]"
                    : "text-[#404040]"
              }`}
            >
              {tooltip.status === "P"
                ? "Present"
                : tooltip.status === "A"
                  ? "Absent"
                  : tooltip.status}
              {tooltip.isExtra ? " · Extra" : ""}
            </span>
            <span className="text-[0.66rem] font-medium text-[#666666]">
              {tooltip.dateStr}
            </span>
          </div>
          <div className="text-[0.64rem] font-bold uppercase tracking-[0.06em] text-[#666666]">
            Topic
          </div>
          <p
            className={`text-[0.8rem] leading-[1.35] mt-0.5 whitespace-normal break-words ${
              tooltip.topic
                ? "font-bold text-[#111111]"
                : "font-medium text-[#666666]"
            }`}
          >
            {tooltip.topic || "No topic recorded"}
          </p>
        </div>
      ) : null}
    </section>
  );
}

