"use client";

import { useEffect, useRef, useState } from "react";
import LoginScreen from "@/components/LoginScreen";
import SubjectSelector, {
  getDefaultSelectedKeys,
} from "@/components/SubjectSelector";
import AdmissionDateStep from "@/components/AdmissionDateStep";
import ThemeStep from "@/components/ThemeStep";
import BackgroundMedia from "@/components/BackgroundMedia";
import Dashboard from "@/components/Dashboard";
import {
  DEFAULT_THEME,
  resolveMediaKind,
  sanitizeTheme,
} from "@/lib/themes";

const STORAGE_KEY = "am_student_creds_v1";
const SUBJECT_PREF_PREFIX = "am_selected_subjects_v1:";
const ADMISSION_DATE_PREFIX = "am_admission_date_v1:";
const THEME_PREF_PREFIX = "am_theme_pref_v1:";

function readSavedSubjectKeys(email) {
  try {
    const raw = localStorage.getItem(SUBJECT_PREF_PREFIX + email.toLowerCase());
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch (_) {
    return null;
  }
}

function saveSubjectKeys(email, keys) {
  try {
    localStorage.setItem(
      SUBJECT_PREF_PREFIX + email.toLowerCase(),
      JSON.stringify(keys)
    );
  } catch (_) {}
}

function readSavedAdmissionDate(email) {
  try {
    return localStorage.getItem(ADMISSION_DATE_PREFIX + email.toLowerCase()) || "";
  } catch (_) {
    return "";
  }
}

function saveAdmissionDate(email, dateStr) {
  try {
    const key = ADMISSION_DATE_PREFIX + email.toLowerCase();
    if (dateStr) {
      localStorage.setItem(key, dateStr);
    } else {
      localStorage.removeItem(key);
    }
  } catch (_) {}
}

function readSavedTheme(email) {
  try {
    const raw = localStorage.getItem(THEME_PREF_PREFIX + email.toLowerCase());
    if (!raw) return { ...DEFAULT_THEME };
    return sanitizeTheme(JSON.parse(raw));
  } catch (_) {
    return { ...DEFAULT_THEME };
  }
}

function saveThemePref(email, theme) {
  try {
    localStorage.setItem(
      THEME_PREF_PREFIX + email.toLowerCase(),
      JSON.stringify(sanitizeTheme(theme))
    );
  } catch (_) {}
}

/**
 * Filters raw dashboard data by selected subject keys and optional admissionDate ("YYYY-MM-DD").
 * When admissionDate is set, present/total/percentage are recalculated from logs on or after that date.
 */
function buildDashboardView(rawData, keys, admissionDate) {
  const keySet = new Set(keys);
  const cutoff = typeof admissionDate === "string" ? admissionDate.trim() : "";

  const filteredSubjects = (rawData.subjects || [])
    .filter((s) => keySet.has(s.key))
    .map((sub) => {
      if (!cutoff) return sub;

      const filteredLogs = (sub.logs || []).filter((l) => l.date >= cutoff);
      let present = 0;
      let total = 0;

      filteredLogs.forEach((l) => {
        if (l.status === "P") {
          present += 1;
          total += 1;
        } else if (l.status === "A") {
          total += 1;
        }
      });

      const percentage = total
        ? Number(((present / total) * 100).toFixed(2))
        : 0;

      return {
        ...sub,
        present,
        total,
        percentage,
        logs: filteredLogs,
      };
    });

  const totalPresent = filteredSubjects.reduce((sum, s) => sum + s.present, 0);
  const totalClasses = filteredSubjects.reduce((sum, s) => sum + s.total, 0);
  const overallPct = totalClasses
    ? Number(((totalPresent / totalClasses) * 100).toFixed(2))
    : 0;

  return {
    ...rawData,
    admissionDate: cutoff,
    subjects: filteredSubjects,
    totalPresent,
    totalClasses,
    overallPct,
  };
}

async function fetchSubjectsOnly(email, password) {
  const res = await fetch("/api/attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, mode: "subjects" }),
  });
  return res.json();
}

async function fetchDashboardData({
  email,
  password,
  token,
  student,
  subjects,
  selectedKeys,
}) {
  const res = await fetch("/api/attendance", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email,
      password,
      token,
      student,
      subjects,
      selectedKeys,
    }),
  });
  return res.json();
}

export default function HomePage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("Signing in...");
  const [refreshing, setRefreshing] = useState(false);

  const [view, setView] = useState("login"); // "login" | "subjects" | "admission-date" | "theme" | "dashboard"
  const [activeCreds, setActiveCreds] = useState(null);
  const [sessionContext, setSessionContext] = useState(null); // { token, student, subjects }
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [admissionDate, setAdmissionDate] = useState("");
  const [theme, setTheme] = useState(() => ({ ...DEFAULT_THEME }));
  const [mediaError, setMediaError] = useState("");
  const [rawDashboardData, setRawDashboardData] = useState(null);

  const [prefetchedAllData, setPrefetchedAllData] = useState(null);
  const [prefetchStatus, setPrefetchStatus] = useState("idle"); // "idle" | "syncing" | "ready"
  const prefetchPromiseRef = useRef(null);
  const sessionIdRef = useRef(0);

  const hasCustomBg =
    resolveMediaKind(theme?.bgUrl, theme?.bgType) !== "none" && !mediaError;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme?.preset || "light");
    root.setAttribute("data-has-bg", hasCustomBg ? "true" : "false");
  }, [theme?.preset, hasCustomBg]);

  function startBackgroundPrefetch({ creds, token, student, subjects, sessionId }) {
    setPrefetchedAllData(null);
    setPrefetchStatus("syncing");

    const promise = fetchDashboardData({
      email: creds.email,
      password: creds.password,
      token,
      student,
      subjects,
    })
      .then((result) => {
        if (sessionIdRef.current !== sessionId) return null;
        if (result?.ok) {
          setPrefetchedAllData(result);
          setPrefetchStatus("ready");
          return result;
        }
        setPrefetchStatus("idle");
        return null;
      })
      .catch(() => {
        if (sessionIdRef.current === sessionId) {
          setPrefetchStatus("idle");
        }
        return null;
      });

    prefetchPromiseRef.current = promise;
    return promise;
  }

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return;
        const creds = JSON.parse(saved);
        if (!creds?.email || !creds?.password) return;

        setEmail(creds.email);
        setPassword(creds.password);
        setLoadingText("Restoring your session...");
        setLoading(true);

        const savedKeys = readSavedSubjectKeys(creds.email);
        const savedDate = readSavedAdmissionDate(creds.email);
        const savedTheme = readSavedTheme(creds.email);
        setTheme(savedTheme);
        setMediaError("");

        if (savedKeys) {
          const result = await fetchDashboardData({
            email: creds.email,
            password: creds.password,
            selectedKeys: savedKeys,
          });
          if (!cancelled && result.ok) {
            sessionIdRef.current += 1;
            setActiveCreds(creds);
            setSelectedKeys(savedKeys);
            setAdmissionDate(savedDate);
            setSessionContext({
              token: result.token,
              student: result.student,
              subjects: result.availableSubjects || [],
            });
            setRawDashboardData(result);
            setView("dashboard");
            setLoading(false);
            return;
          }
        } else {
          const subRes = await fetchSubjectsOnly(creds.email, creds.password);
          if (!cancelled && subRes.ok) {
            const sid = ++sessionIdRef.current;
            const available = subRes.subjects || [];
            setActiveCreds(creds);
            setSessionContext({
              token: subRes.token,
              student: subRes.student,
              subjects: available,
            });
            setSelectedKeys(getDefaultSelectedKeys(available));
            setAdmissionDate(savedDate);
            setView("subjects");
            setLoading(false);

            startBackgroundPrefetch({
              creds,
              token: subRes.token,
              student: subRes.student,
              subjects: available,
              sessionId: sid,
            });
            return;
          }
        }

        if (!cancelled) {
          setLoading(false);
          setLoadingText("Signing in...");
        }
      } catch (_) {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    setError("");
    setLoadingText("Signing in & loading subjects...");
    setLoading(true);

    try {
      const subRes = await fetchSubjectsOnly(trimmedEmail, password);
      if (!subRes.ok) {
        setError(
          subRes.error || "Login failed. Check your email and password."
        );
        return;
      }

      const sid = ++sessionIdRef.current;
      const creds = { email: trimmedEmail, password };
      setActiveCreds(creds);
      if (remember) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(creds));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }

      const available = subRes.subjects || [];
      const savedKeys = readSavedSubjectKeys(trimmedEmail);
      const validSavedKeys = savedKeys
        ? savedKeys.filter((k) => available.some((s) => s.key === k))
        : [];
      const initialKeys =
        validSavedKeys.length > 0
          ? validSavedKeys
          : getDefaultSelectedKeys(available);
      const savedDate = readSavedAdmissionDate(trimmedEmail);
      const savedTheme = readSavedTheme(trimmedEmail);

      setSessionContext({
        token: subRes.token,
        student: subRes.student,
        subjects: available,
      });
      setSelectedKeys(initialKeys);
      setAdmissionDate(savedDate);
      setTheme(savedTheme);
      setMediaError("");
      setRawDashboardData(null);
      setView("subjects");

      // Immediately prefetch all attendance summaries & logs in the background
      // while the user chooses subjects, admission date, and theme.
      startBackgroundPrefetch({
        creds,
        token: subRes.token,
        student: subRes.student,
        subjects: available,
        sessionId: sid,
      });
    } catch (_) {
      setError("Network error while connecting to server.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubjectsSelected(keys) {
    if (!activeCreds) return;
    setError("");
    saveSubjectKeys(activeCreds.email, keys);
    setSelectedKeys(keys);
    setView("admission-date");
  }

  function handleAdmissionDateSelected(chosenDate) {
    if (!activeCreds) return;
    setError("");
    saveAdmissionDate(activeCreds.email, chosenDate);
    setAdmissionDate(chosenDate);
    setView("theme");
  }

  function handleThemeChange(nextTheme) {
    setMediaError("");
    const sanitized = sanitizeTheme(nextTheme);
    setTheme(sanitized);
    if (activeCreds?.email) {
      saveThemePref(activeCreds.email, sanitized);
    }
  }

  async function handleConfirmTheme(finalTheme) {
    if (!activeCreds) return;
    setError("");
    const sanitized = sanitizeTheme(finalTheme);
    setTheme(sanitized);
    saveThemePref(activeCreds.email, sanitized);

    // 1. Instant path: background prefetch already finished
    if (prefetchedAllData?.ok) {
      setRawDashboardData(prefetchedAllData);
      setView("dashboard");
      return;
    }

    // 2. Instant path if updating theme/date from an already-loaded dashboard
    if (rawDashboardData?.ok) {
      const hasAllSelected = selectedKeys.every((k) =>
        (rawDashboardData.subjects || []).some((s) => s.key === k)
      );
      if (hasAllSelected) {
        setView("dashboard");
        return;
      }
    }

    setLoading(true);

    try {
      // 3. Await in-flight background prefetch if still running
      if (prefetchPromiseRef.current) {
        const allData = await prefetchPromiseRef.current;
        if (allData?.ok) {
          setRawDashboardData(allData);
          setView("dashboard");
          return;
        }
      }

      // 4. Fallback: fetch only the selected subjects directly
      const result = await fetchDashboardData({
        email: activeCreds.email,
        password: activeCreds.password,
        token: sessionContext?.token,
        student: sessionContext?.student,
        subjects: sessionContext?.subjects,
        selectedKeys,
      });

      if (!result.ok) {
        setError(result.error || "Failed to load selected subjects.");
        return;
      }

      setSessionContext({
        token: result.token,
        student: result.student,
        subjects: result.availableSubjects || sessionContext?.subjects || [],
      });
      setRawDashboardData(result);
      setView("dashboard");
    } catch (_) {
      setError("Network error while fetching attendance logs.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    if (!activeCreds) return;
    setRefreshing(true);
    try {
      const result = await fetchDashboardData({
        email: activeCreds.email,
        password: activeCreds.password,
        selectedKeys,
      });
      if (result.ok) {
        sessionIdRef.current += 1;
        prefetchPromiseRef.current = null;
        setPrefetchedAllData(null);
        setPrefetchStatus("idle");
        setSessionContext({
          token: result.token,
          student: result.student,
          subjects: result.availableSubjects || sessionContext?.subjects || [],
        });
        setRawDashboardData(result);
      }
    } finally {
      setRefreshing(false);
    }
  }

  function ensureBackgroundPrefetch() {
    if (
      activeCreds &&
      sessionContext?.subjects?.length &&
      !prefetchedAllData &&
      prefetchStatus !== "syncing"
    ) {
      startBackgroundPrefetch({
        creds: activeCreds,
        token: sessionContext.token,
        student: sessionContext.student,
        subjects: sessionContext.subjects,
        sessionId: sessionIdRef.current,
      });
    }
  }

  function handleEditSubjects() {
    setError("");
    setView("subjects");
    ensureBackgroundPrefetch();
  }

  function handleEditTheme() {
    setError("");
    setView("theme");
    ensureBackgroundPrefetch();
  }

  function handleLogout() {
    sessionIdRef.current += 1;
    prefetchPromiseRef.current = null;
    localStorage.removeItem(STORAGE_KEY);
    setActiveCreds(null);
    setSessionContext(null);
    setSelectedKeys([]);
    setAdmissionDate("");
    setTheme({ ...DEFAULT_THEME });
    setMediaError("");
    setRawDashboardData(null);
    setPrefetchedAllData(null);
    setPrefetchStatus("idle");
    setError("");
    setView("login");
  }

  let content = null;

  if (view === "dashboard" && rawDashboardData) {
    const dashboardData = buildDashboardView(
      rawDashboardData,
      selectedKeys,
      admissionDate
    );
    content = (
      <Dashboard
        data={dashboardData}
        theme={theme}
        refreshing={refreshing}
        onEditSubjects={handleEditSubjects}
        onEditTheme={handleEditTheme}
        onRefresh={handleRefresh}
        onLogout={handleLogout}
      />
    );
  } else if (view === "theme" && sessionContext) {
    content = (
      <ThemeStep
        student={sessionContext.student}
        theme={theme}
        selectedCount={selectedKeys.length}
        admissionDate={admissionDate}
        loading={loading}
        prefetchStatus={prefetchStatus}
        mediaError={mediaError}
        error={error}
        canCancel={Boolean(rawDashboardData)}
        onThemeChange={handleThemeChange}
        onBackToAdmissionDate={() => {
          setError("");
          setView("admission-date");
          ensureBackgroundPrefetch();
        }}
        onConfirm={handleConfirmTheme}
        onCancel={() => {
          setError("");
          setView("dashboard");
        }}
        onLogout={handleLogout}
      />
    );
  } else if (view === "admission-date" && sessionContext) {
    content = (
      <AdmissionDateStep
        student={sessionContext.student}
        initialDate={admissionDate}
        selectedCount={selectedKeys.length}
        loading={loading}
        prefetchStatus={prefetchStatus}
        error={error}
        canCancel={Boolean(rawDashboardData)}
        onBackToSubjects={() => {
          setError("");
          setView("subjects");
          ensureBackgroundPrefetch();
        }}
        onConfirm={handleAdmissionDateSelected}
        onCancel={() => {
          setError("");
          setView("dashboard");
        }}
        onLogout={handleLogout}
      />
    );
  } else if (view === "subjects" && sessionContext) {
    content = (
      <SubjectSelector
        student={sessionContext.student}
        subjects={sessionContext.subjects}
        initialSelectedKeys={selectedKeys}
        loading={loading}
        prefetchStatus={prefetchStatus}
        error={error}
        canCancel={Boolean(rawDashboardData)}
        onConfirm={handleSubjectsSelected}
        onCancel={() => {
          setError("");
          setView("dashboard");
        }}
        onLogout={handleLogout}
      />
    );
  } else {
    content = (
      <LoginScreen
        email={email}
        password={password}
        remember={remember}
        error={error}
        loading={loading}
        loadingText={loadingText}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onRememberChange={setRemember}
        onSubmit={handleLogin}
      />
    );
  }

  return (
    <>
      <BackgroundMedia theme={theme} onMediaError={setMediaError} />
      <div className="relative z-10 min-h-screen">{content}</div>
    </>
  );
}
