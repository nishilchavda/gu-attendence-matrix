"use client";

import { useEffect, useRef, useState } from "react";
import LoginScreen from "@/components/LoginScreen";
import SubjectSelector, {
  getDefaultSelectedKeys,
} from "@/components/SubjectSelector";
import AdmissionDateStep from "@/components/AdmissionDateStep";
import ThemeStep from "@/components/ThemeStep";
import Dashboard from "@/components/Dashboard";
import { DEFAULT_THEME, sanitizeTheme } from "@/lib/themes";

const STORAGE_KEY = "am_student_creds_v1";
const SUBJECT_PREF_PREFIX = "am_selected_subjects_v1:";
const ADMISSION_DATE_PREFIX = "am_admission_date_v1:";
const MEDICAL_LEAVES_PREFIX = "am_medical_leaves_v1:";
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

function sanitizeMedicalLeaves(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => ({
      from: typeof item?.from === "string" ? item.from.trim() : "",
      to: typeof item?.to === "string" ? item.to.trim() : "",
    }))
    .filter((item) => item.from && item.to && item.from <= item.to);
}

function readSavedMedicalLeaves(email) {
  try {
    const raw = localStorage.getItem(
      MEDICAL_LEAVES_PREFIX + email.toLowerCase()
    );
    if (!raw) return [];
    return sanitizeMedicalLeaves(JSON.parse(raw));
  } catch (_) {
    return [];
  }
}

function saveMedicalLeaves(email, leaves) {
  try {
    const key = MEDICAL_LEAVES_PREFIX + email.toLowerCase();
    const cleaned = sanitizeMedicalLeaves(leaves);
    if (cleaned.length > 0) {
      localStorage.setItem(key, JSON.stringify(cleaned));
    } else {
      localStorage.removeItem(key);
    }
  } catch (_) {}
}

function isDateInMedicalLeaves(dateStr, leaves) {
  return leaves.some((l) => dateStr >= l.from && dateStr <= l.to);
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
 * Filters raw dashboard data by selected subject keys, optional admissionDate ("YYYY-MM-DD"),
 * and optional medicalLeaves ([{ from, to }]). Absences inside medical leave ranges count as Present.
 */
function buildDashboardView(rawData, keys, admissionDate, medicalLeaves) {
  const keySet = new Set(keys);
  const cutoff = typeof admissionDate === "string" ? admissionDate.trim() : "";
  const validLeaves = sanitizeMedicalLeaves(medicalLeaves);
  let medicalLeavePresentCount = 0;

  const filteredSubjects = (rawData.subjects || [])
    .filter((s) => keySet.has(s.key))
    .map((sub) => {
      const baseLogs = cutoff
        ? (sub.logs || []).filter((l) => l.date >= cutoff)
        : sub.logs || [];

      let convertedCount = 0;
      const adjustedLogs =
        validLeaves.length > 0
          ? baseLogs.map((l) => {
              if (l.status === "A" && isDateInMedicalLeaves(l.date, validLeaves)) {
                convertedCount += 1;
                return { ...l, status: "P", isMedicalLeave: true };
              }
              return l;
            })
          : baseLogs;

      medicalLeavePresentCount += convertedCount;

      if (!cutoff && convertedCount === 0) {
        return sub;
      }

      if (!cutoff) {
        const total = Number(sub.total || 0);
        const present = Math.min(total, Number(sub.present || 0) + convertedCount);
        const percentage = total
          ? Number(((present / total) * 100).toFixed(2))
          : 0;
        return {
          ...sub,
          present,
          total,
          percentage,
          logs: adjustedLogs,
        };
      }

      let present = 0;
      let total = 0;

      adjustedLogs.forEach((l) => {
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
        logs: adjustedLogs,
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
    medicalLeaves: validLeaves,
    medicalLeavePresentCount,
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
  const [medicalLeaves, setMedicalLeaves] = useState([]);
  const [theme, setTheme] = useState(() => ({ ...DEFAULT_THEME }));
  const [rawDashboardData, setRawDashboardData] = useState(null);

  const [prefetchedAllData, setPrefetchedAllData] = useState(null);
  const [prefetchStatus, setPrefetchStatus] = useState("idle"); // "idle" | "syncing" | "ready"
  const prefetchPromiseRef = useRef(null);
  const sessionIdRef = useRef(0);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      theme?.preset || "light"
    );
  }, [theme?.preset]);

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
        const savedLeaves = readSavedMedicalLeaves(creds.email);
        const savedTheme = readSavedTheme(creds.email);
        setTheme(savedTheme);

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
            setMedicalLeaves(savedLeaves);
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
            setMedicalLeaves(savedLeaves);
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
      const savedLeaves = readSavedMedicalLeaves(trimmedEmail);
      const savedTheme = readSavedTheme(trimmedEmail);

      setSessionContext({
        token: subRes.token,
        student: subRes.student,
        subjects: available,
      });
      setSelectedKeys(initialKeys);
      setAdmissionDate(savedDate);
      setMedicalLeaves(savedLeaves);
      setTheme(savedTheme);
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

  function handleAdmissionDateSelected(chosenDate, chosenLeaves) {
    if (!activeCreds) return;
    setError("");
    const sanitizedLeaves = sanitizeMedicalLeaves(chosenLeaves);
    saveAdmissionDate(activeCreds.email, chosenDate);
    saveMedicalLeaves(activeCreds.email, sanitizedLeaves);
    setAdmissionDate(chosenDate);
    setMedicalLeaves(sanitizedLeaves);
    setView("theme");
  }

  function handleThemeChange(nextTheme) {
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
    setMedicalLeaves([]);
    setTheme({ ...DEFAULT_THEME });
    setRawDashboardData(null);
    setPrefetchedAllData(null);
    setPrefetchStatus("idle");
    setError("");
    setView("login");
  }

  if (view === "dashboard" && rawDashboardData) {
    const dashboardData = buildDashboardView(
      rawDashboardData,
      selectedKeys,
      admissionDate,
      medicalLeaves
    );
    return (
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
  }

  if (view === "theme" && sessionContext) {
    return (
      <ThemeStep
        student={sessionContext.student}
        theme={theme}
        selectedCount={selectedKeys.length}
        admissionDate={admissionDate}
        medicalLeaveCount={medicalLeaves.length}
        loading={loading}
        prefetchStatus={prefetchStatus}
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
  }

  if (view === "admission-date" && sessionContext) {
    return (
      <AdmissionDateStep
        student={sessionContext.student}
        initialDate={admissionDate}
        initialMedicalLeaves={medicalLeaves}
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
  }

  if (view === "subjects" && sessionContext) {
    return (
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
  }

  return (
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
