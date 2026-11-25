"use client";

import { useEffect, useRef, useState } from "react";
import LoginScreen from "@/components/LoginScreen";
import SubjectSelector, {
  getDefaultSelectedKeys,
} from "@/components/SubjectSelector";
import Dashboard from "@/components/Dashboard";

const STORAGE_KEY = "am_student_creds_v1";
const SUBJECT_PREF_PREFIX = "am_selected_subjects_v1:";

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

function buildDashboardFromAll(allData, keys) {
  const keySet = new Set(keys);
  const filteredSubjects = (allData.subjects || []).filter((s) =>
    keySet.has(s.key)
  );
  const totalPresent = filteredSubjects.reduce((sum, s) => sum + s.present, 0);
  const totalClasses = filteredSubjects.reduce((sum, s) => sum + s.total, 0);
  const overallPct = totalClasses
    ? Number(((totalPresent / totalClasses) * 100).toFixed(2))
    : 0;

  return {
    ...allData,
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

  const [view, setView] = useState("login"); // "login" | "subjects" | "dashboard"
  const [activeCreds, setActiveCreds] = useState(null);
  const [sessionContext, setSessionContext] = useState(null); // { token, student, subjects }
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [currentData, setCurrentData] = useState(null);

  const [prefetchedAllData, setPrefetchedAllData] = useState(null);
  const [prefetchStatus, setPrefetchStatus] = useState("idle"); // "idle" | "syncing" | "ready"
  const prefetchPromiseRef = useRef(null);
  const sessionIdRef = useRef(0);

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
            setSessionContext({
              token: result.token,
              student: result.student,
              subjects: result.availableSubjects || [],
            });
            setCurrentData(result);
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

      setSessionContext({
        token: subRes.token,
        student: subRes.student,
        subjects: available,
      });
      setSelectedKeys(initialKeys);
      setCurrentData(null);
      setView("subjects");

      // Immediately prefetch all attendance summaries & logs in the background
      // while the user views or adjusts their subject selection.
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

  async function handleConfirmSubjects(keys) {
    if (!activeCreds) return;
    setError("");

    // 1. Instant path: background prefetch already finished while user was on selector
    if (prefetchedAllData?.ok) {
      saveSubjectKeys(activeCreds.email, keys);
      setSelectedKeys(keys);
      setCurrentData(buildDashboardFromAll(prefetchedAllData, keys));
      setView("dashboard");
      return;
    }

    setLoading(true);

    try {
      // 2. Await in-flight background prefetch if still running
      if (prefetchPromiseRef.current) {
        const allData = await prefetchPromiseRef.current;
        if (allData?.ok) {
          saveSubjectKeys(activeCreds.email, keys);
          setSelectedKeys(keys);
          setCurrentData(buildDashboardFromAll(allData, keys));
          setView("dashboard");
          return;
        }
      }

      // 3. Fallback: fetch only the selected subjects directly
      const result = await fetchDashboardData({
        email: activeCreds.email,
        password: activeCreds.password,
        token: sessionContext?.token,
        student: sessionContext?.student,
        subjects: sessionContext?.subjects,
        selectedKeys: keys,
      });

      if (!result.ok) {
        setError(result.error || "Failed to load selected subjects.");
        return;
      }

      saveSubjectKeys(activeCreds.email, keys);
      setSelectedKeys(keys);
      setSessionContext({
        token: result.token,
        student: result.student,
        subjects: result.availableSubjects || sessionContext?.subjects || [],
      });
      setCurrentData(result);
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
        setCurrentData(result);
      }
    } finally {
      setRefreshing(false);
    }
  }

  function handleEditSubjects() {
    setError("");
    setView("subjects");

    // If cache was cleared (e.g. after Refresh or auto-restore), preload in background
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

  function handleLogout() {
    sessionIdRef.current += 1;
    prefetchPromiseRef.current = null;
    localStorage.removeItem(STORAGE_KEY);
    setActiveCreds(null);
    setSessionContext(null);
    setSelectedKeys([]);
    setCurrentData(null);
    setPrefetchedAllData(null);
    setPrefetchStatus("idle");
    setError("");
    setView("login");
  }

  if (view === "dashboard" && currentData) {
    return (
      <Dashboard
        data={currentData}
        refreshing={refreshing}
        onEditSubjects={handleEditSubjects}
        onRefresh={handleRefresh}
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
        canCancel={Boolean(currentData)}
        onConfirm={handleConfirmSubjects}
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
