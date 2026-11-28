"use client";

import { useState } from "react";

export default function LoginScreen({
  email,
  password,
  remember,
  error,
  loading,
  loadingText,
  onEmailChange,
  onPasswordChange,
  onRememberChange,
  onSubmit,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center px-5 py-8">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-[410px] bg-[var(--am-surface)] backdrop-blur-md border-2 border-[var(--am-border)] p-8"
      >
        <h1 className="text-[1.5rem] font-bold tracking-[-0.02em] text-[var(--am-text)]">
          Attendance Matrix
        </h1>
        <p className="text-[0.88rem] text-[var(--am-muted)] mt-2 mb-7 leading-[1.5]">
          Sign in with your college portal email and password!
        </p>

        {error ? (
          <div className="bg-[var(--am-red-bg)] text-[var(--am-red)] border-t-2 border-[var(--am-red)] text-[0.82rem] font-semibold px-3.5 py-3 mb-5">
            {error}
          </div>
        ) : null}

        <div className="mb-[18px]">
          <label
            htmlFor="emailInput"
            className="block text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[var(--am-text)] mb-2"
          >
            Student Email
          </label>
          <div className="relative flex items-center">
            <input
              type="email"
              id="emailInput"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="yourname@gmail.com"
              required
              autoComplete="email"
              className="w-full px-3.5 py-3 border border-[var(--am-border)] rounded-none text-[0.92rem] text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:border-[var(--am-accent)] focus:bg-[var(--am-surface-alt)]"
            />
          </div>
        </div>

        <div className="mb-[18px]">
          <label
            htmlFor="passwordInput"
            className="block text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[var(--am-text)] mb-2"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <input
              type={showPassword ? "text" : "password"}
              id="passwordInput"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Enter your password"
              required
              autoComplete="current-password"
              className="w-full pl-3.5 pr-16 py-3 border border-[var(--am-border)] rounded-none text-[0.92rem] text-[var(--am-text)] bg-[var(--am-surface)] outline-none transition-colors duration-200 focus:border-[var(--am-accent)] focus:bg-[var(--am-surface-alt)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 bg-transparent border-0 text-[var(--am-muted)] hover:text-[var(--am-text)] text-[0.72rem] font-bold uppercase tracking-[0.05em] cursor-pointer px-1.5 py-1 transition-colors duration-200"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[0.82rem] text-[var(--am-muted)] mb-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => onRememberChange(e.target.checked)}
              style={{ accentColor: "var(--am-accent)" }}
            />
            Remember session on this device
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-[13px] px-4 bg-[var(--am-accent)] hover:bg-[var(--am-accent-hover)] text-[var(--am-accent-text)] border border-[var(--am-accent)] rounded-none text-[0.84rem] font-bold uppercase tracking-[0.06em] cursor-pointer transition-colors duration-200 disabled:opacity-55 disabled:cursor-not-allowed"
        >
          {loading ? loadingText : "View My Attendance"}
        </button>
      </form>
    </div>
  );
}
