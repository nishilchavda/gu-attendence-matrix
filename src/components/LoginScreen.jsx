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
    <div className="min-h-screen flex items-center justify-center px-5 py-8 bg-white">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-[410px] bg-white border-2 border-[#111111] border-b border-[#e5e5e5] p-8"
      >
        <h1 className="text-[1.5rem] font-bold tracking-[-0.02em] text-[#111111]">
          Attendance Matrix
        </h1>
        <p className="text-[0.88rem] text-[#666666] mt-2 mb-7 leading-[1.5]">
          Sign in with your college portal email and password!
        </p>

        {error ? (
          <div className="bg-[#fee2e2] text-[#dc2626] border-t-2 border-[#dc2626] text-[0.82rem] font-semibold px-3.5 py-3 mb-5">
            {error}
          </div>
        ) : null}

        <div className="mb-[18px]">
          <label
            htmlFor="emailInput"
            className="block text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[#111111] mb-2"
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
              className="w-full px-3.5 py-3 border border-[#e5e5e5] rounded-none text-[0.92rem] text-[#111111] bg-white outline-none transition-colors duration-200 focus:border-[#111111] focus:bg-[#f7f7f7]"
            />
          </div>
        </div>

        <div className="mb-[18px]">
          <label
            htmlFor="passwordInput"
            className="block text-[0.72rem] font-bold uppercase tracking-[0.06em] text-[#111111] mb-2"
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
              className="w-full pl-3.5 pr-16 py-3 border border-[#e5e5e5] rounded-none text-[0.92rem] text-[#111111] bg-white outline-none transition-colors duration-200 focus:border-[#111111] focus:bg-[#f7f7f7]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-2.5 bg-transparent border-0 text-[#666666] hover:text-[#111111] text-[0.72rem] font-bold uppercase tracking-[0.05em] cursor-pointer px-1.5 py-1 transition-colors duration-200"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-[0.82rem] text-[#666666] mb-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => onRememberChange(e.target.checked)}
              className="accent-[#111111]"
            />
            Remember session on this device
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-[13px] px-4 bg-[#111111] hover:bg-[#333333] text-white border border-[#111111] rounded-none text-[0.84rem] font-bold uppercase tracking-[0.06em] cursor-pointer transition-colors duration-200 disabled:opacity-55 disabled:cursor-not-allowed"
        >
          {loading ? loadingText : "View My Attendance"}
        </button>
      </form>
    </div>
  );
}

