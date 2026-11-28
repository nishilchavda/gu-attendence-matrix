"use client";

import { useState } from "react";
import {
  DEFAULT_THEME,
  THEME_PRESETS,
  isValidHttpUrl,
  resolveMediaKind,
} from "@/lib/themes";

export default function ThemeStep({
  student,
  theme,
  selectedCount,
  admissionDate,
  loading,
  prefetchStatus,
  mediaError,
  error,
  canCancel,
  onThemeChange,
  onBackToAdmissionDate,
  onConfirm,
  onCancel,
  onLogout,
}) {
  const [urlInput, setUrlInput] = useState(theme?.bgUrl || "");
  const [localError, setLocalError] = useState("");

  function handlePresetSelect(presetId) {
    onThemeChange({
      ...theme,
      preset: presetId,
    });
  }

  function handleBgTypeChange(bgType) {
    setLocalError("");
    onThemeChange({
      ...theme,
      bgType,
    });
  }

  function handleUrlChange(value) {
    setLocalError("");
    setUrlInput(value);
    const trimmed = value.trim();
    if (!trimmed) {
      onThemeChange({ ...theme, bgUrl: "" });
      return;
    }
    if (isValidHttpUrl(trimmed)) {
      onThemeChange({ ...theme, bgUrl: trimmed });
    }
  }

  function handleClearBackground() {
    setLocalError("");
    setUrlInput("");
    onThemeChange({ ...theme, bgUrl: "", bgType: "auto" });
  }

  function handleResetAll() {
    setLocalError("");
    setUrlInput("");
    onThemeChange({ ...DEFAULT_THEME });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (trimmed && !isValidHttpUrl(trimmed)) {
      setLocalError(
        "Please enter a valid direct http:// or https:// URL for the image, GIF, or video."
      );
      return;
    }
    const finalTheme = {
      ...theme,
      bgUrl: trimmed,
    };
    onThemeChange(finalTheme);
    onConfirm(finalTheme);
  }

  const trimmedUrl = urlInput.trim();
  const detectedKind = resolveMediaKind(trimmedUrl, theme?.bgType);
  const activeError = localError || mediaError || error;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-[640px] bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] p-6 sm:p-8"
      >
        <div className="flex flex-wrap justify-between items-start gap-4 pb-5 border-b border-[var(--am-border)] mb-6">
          <div>
            <div className="text-[0.68rem] font-bold uppercase tracking-[0.08em] text-[var(--am-muted)] mb-1">
              {student?.rollNo ? `#${student.rollNo} · ` : ""}
              {student?.name || "Student"}
            </div>
            <h1 className="text-[1.4rem] font-bold tracking-[-0.02em] text-[var(--am-text)]">
              Theme & Background
            </h1>
            <p className="text-[0.85rem] text-[var(--am-muted)] mt-1 leading-[1.45]">
              Pick a color theme or paste a direct image, GIF, or MP4 video URL
              for a live custom background.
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

        {activeError ? (
          <div className="bg-[var(--am-red-bg)] text-[var(--am-red)] border-t-2 border-[var(--am-red)] text-[0.82rem] font-semibold px-3.5 py-3 mb-5">
            {activeError}
          </div>
        ) : null}

        {/* PRESET COLOR THEMES */}
        <div className="mb-6">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[var(--am-text)]">
              Color Theme
            </span>
            <button
              type="button"
              onClick={handleResetAll}
              className="bg-transparent border-0 text-[var(--am-muted)] hover:text-[var(--am-text)] text-[0.7rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200"
            >
              Reset Default
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {THEME_PRESETS.map((preset) => {
              const active = theme?.preset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handlePresetSelect(preset.id)}
                  className={`flex items-center gap-2.5 p-3 border text-left cursor-pointer transition-colors duration-200 ${
                    active
                      ? "border-2 border-[var(--am-accent)] bg-[var(--am-surface-alt)]"
                      : "border border-[var(--am-border)] bg-[var(--am-surface)] hover:bg-[var(--am-surface-alt)]"
                  }`}
                >
                  <span
                    className="w-6 h-6 shrink-0 border flex items-center justify-center"
                    style={{
                      backgroundColor: preset.swatchBg,
                      borderColor: preset.swatchBorder,
                    }}
                  >
                    <span
                      className="w-2.5 h-2.5 block"
                      style={{ backgroundColor: preset.swatchAccent }}
                    />
                  </span>
                  <span className="text-[0.78rem] font-bold text-[var(--am-text)] leading-tight">
                    {preset.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* CUSTOM IMAGE / GIF / VIDEO BACKGROUND */}
        <div className="mb-6 pt-5 border-t border-[var(--am-border)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label
              htmlFor="bgMediaUrlInput"
              className="text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[var(--am-text)]"
            >
              Background Image / GIF / Video Link (Optional)
            </label>
            {urlInput ? (
              <button
                type="button"
                onClick={handleClearBackground}
                className="bg-transparent border-0 text-[var(--am-muted)] hover:text-[var(--am-text)] text-[0.7rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200"
              >
                Clear Media
              </button>
            ) : null}
          </div>

          <input
            type="url"
            id="bgMediaUrlInput"
            value={urlInput}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://example.com/scene.gif or video.mp4"
            className="w-full px-3.5 py-3 border border-[var(--am-border)] rounded-none text-[0.9rem] text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:border-[var(--am-accent)] focus:bg-[var(--am-surface-alt)]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
            <div className="flex items-center gap-1.5">
              {[
                { id: "auto", label: "Auto" },
                { id: "image", label: "Image / GIF" },
                { id: "video", label: "Video" },
              ].map((opt) => {
                const selected = (theme?.bgType || "auto") === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleBgTypeChange(opt.id)}
                    className={`px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.05em] border cursor-pointer transition-colors duration-200 ${
                      selected
                        ? "bg-[var(--am-accent)] text-[var(--am-accent-text)] border-[var(--am-accent)]"
                        : "bg-[var(--am-surface)] text-[var(--am-muted)] border-[var(--am-border)] hover:text-[var(--am-text)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <span className="text-[0.72rem] text-[var(--am-muted)]">
              {detectedKind === "video"
                ? "Active: looping muted video"
                : detectedKind === "image"
                  ? "Active: image / GIF wallpaper"
                  : "Paste a direct .jpg, .png, .gif, or .mp4 URL"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[0.74rem] text-[var(--am-muted)] mb-6 pb-4 border-b border-[var(--am-border)]">
          <span className="font-bold uppercase tracking-[0.04em]">
            {selectedCount} subjects
            {admissionDate ? ` · From ${admissionDate}` : " · Full semester"}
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
            {loading
              ? `Syncing ${selectedCount} selected subjects...`
              : "Open Attendance Dashboard"}
          </button>

          {onBackToAdmissionDate ? (
            <button
              type="button"
              onClick={onBackToAdmissionDate}
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[var(--am-surface)] text-[var(--am-text)] border border-[var(--am-border)] rounded-none text-[0.76rem] font-bold uppercase tracking-[0.05em] cursor-pointer transition-colors duration-200 hover:enabled:bg-[var(--am-accent)] hover:enabled:text-[var(--am-accent-text)] hover:enabled:border-[var(--am-accent)] disabled:opacity-35 disabled:cursor-not-allowed"
            >
              ← Change Admission Date
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
