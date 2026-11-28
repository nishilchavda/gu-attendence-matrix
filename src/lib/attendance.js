const PORTAL_ORIGIN = "https://attendence-system-1910.vercel.app";

/**
 * Authenticates a student against the upstream attendance portal and extracts
 * the session JWT from the Set-Cookie header.
 */
export async function loginStudent(email, password) {
  try {
    const res = await fetch(`${PORTAL_ORIGIN}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ email, password }),
      cache: "no-store",
    });

    if (!res.ok) {
      const errText = await res.text();
      let errData = {};
      try {
        errData = JSON.parse(errText);
      } catch (_) {}
      return {
        ok: false,
        status: res.status,
        error:
          errData?.message ||
          errData?.error ||
          `Invalid email or password (HTTP ${res.status})`,
      };
    }

    const setCookie = res.headers.get("set-cookie") || "";
    const match = setCookie.match(/(?:^|,\s*)token=([^;]+)/);
    const token = match ? match[1] : null;

    if (!token) {
      return {
        ok: false,
        status: 401,
        error: "Login succeeded but no token cookie was returned.",
      };
    }

    let jwtPayload = {};
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      jwtPayload = JSON.parse(Buffer.from(base64, "base64").toString("utf8"));
    } catch (_) {}

    return {
      ok: true,
      token,
      studentName:
        jwtPayload.name || jwtPayload.fullName || email.split("@")[0],
      rollNo: jwtPayload.rollNo || jwtPayload.rno || "",
    };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      error: "Could not reach attendance portal: " + err.message,
    };
  }
}

/**
 * Traverses courses -> batches -> divisions -> semesters -> subjects to extract
 * unique subject descriptors and their upstream API payload IDs.
 */
export function extractSubjects(data) {
  const tree = data?.attendanceDetails || data;
  const out = [];

  const walkCourse = (course) => {
    if (!course || typeof course !== "object") return;
    const courseId = course._id || "";
    for (const batch of course.batches || []) {
      for (const division of batch.divisions || []) {
        for (const semester of division.semesters || []) {
          for (const entry of semester.subjects || []) {
            const subject = entry?.subject;
            if (!subject?._id) continue;
            out.push({
              key: `${subject._id}|${entry._id}`,
              id: subject._id,
              code: subject.code || "",
              name: subject.name || "Unknown Subject",
              payload: {
                batch: batch._id,
                course: courseId,
                division: division._id,
                semester: semester._id,
                semesterSubject: entry._id,
                subject: subject._id,
              },
            });
          }
        }
      }
    }
  };

  if (Array.isArray(tree)) tree.forEach(walkCourse);
  else walkCourse(tree);

  const seen = new Set();
  return out.filter((s) => {
    if (seen.has(s.key)) return false;
    seen.add(s.key);
    return true;
  });
}

function buildAuthHeaders(token) {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    Cookie: `token=${token}`,
  };
}

/**
 * Authenticates and returns only the available subject list (fast 2-request step).
 */
export async function fetchStudentSubjects(email, password) {
  const auth = await loginStudent(email, password);
  if (!auth.ok) {
    return { ok: false, status: auth.status || 401, error: auth.error };
  }

  const headers = buildAuthHeaders(auth.token);

  try {
    const hRes = await fetch(`${PORTAL_ORIGIN}/api/attendances/details`, {
      headers,
      cache: "no-store",
    });
    if (!hRes.ok) {
      return {
        ok: false,
        status: hRes.status,
        error: `Failed to fetch subjects (HTTP ${hRes.status})`,
      };
    }
    const hData = await hRes.json();
    const subjects = extractSubjects(hData);

    return {
      ok: true,
      mode: "subjects",
      token: auth.token,
      student: {
        name: auth.studentName,
        rollNo: auth.rollNo,
        email,
      },
      subjects,
    };
  } catch (err) {
    return { ok: false, status: 500, error: err.message };
  }
}

/**
 * Converts a UTC ISO timestamp (e.g. "2026-10-21T18:30:00.000Z") to an IST YYYY-MM-DD key.
 */
export function toISTDateKey(isoTimestamp) {
  const ms = new Date(isoTimestamp).getTime();
  if (Number.isNaN(ms)) return null;
  const istMs = ms + 5.5 * 60 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

function formatISTTime(isoTimestamp) {
  if (!isoTimestamp) return "";
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatISTTimeRange(fromIso, toIso) {
  const fromStr = formatISTTime(fromIso);
  const toStr = formatISTTime(toIso);
  if (fromStr && toStr) return `${fromStr} – ${toStr}`;
  return fromStr || toStr || "";
}

/**
 * Normalizes raw upstream attendance log entries into { date, status, topic, isExtra, time }.
 */
export function normalizeLogs(rawList) {
  if (!Array.isArray(rawList)) return [];
  return rawList
    .map((item) => {
      const dateKey = toISTDateKey(item.date || item.from);
      if (!dateKey) return null;

      let status = "P";
      if (typeof item.isPresent === "boolean") {
        status = item.isPresent ? "P" : "A";
      } else if (typeof item.status === "string") {
        const s = item.status.trim().toUpperCase();
        if (s.startsWith("A")) status = "A";
        else if (s.startsWith("CAN")) status = "CAN";
        else if (s.startsWith("PRX")) status = "PRX";
      }

      return {
        date: dateKey,
        status,
        topic: item.topic || "",
        isExtra: Boolean(item.isExtraTopic),
        time: formatISTTimeRange(item.from, item.to),
      };
    })
    .filter(Boolean);
}

async function fetchSubjectLogs(baseUrl, headers, totalExpected) {
  const allItems = [];
  const offset = 10;
  const maxPages = Math.max(1, Math.ceil((totalExpected || 10) / offset) + 1);

  for (let page = 1; page <= maxPages; page++) {
    const url = `${baseUrl}?page=${page}&offset=${offset}`;
    const res = await fetch(url, { headers, cache: "no-store" });
    if (!res.ok) {
      if (page === 1) {
        const errBody = await res.text().catch(() => "");
        console.log(`[Logs Debug] ${res.status} for ${url} -> ${errBody.slice(0, 300)}`);
      }
      break;
    }
    const data = await res.json();
    const list = Array.isArray(data)
      ? data
      : data?.attendances || data?.data?.attendances || data?.data || data?.records || data?.logs || [];
    if (!Array.isArray(list) || list.length === 0) {
      if (page === 1) {
        const keys = data && typeof data === "object" ? Object.keys(data).join(",") : typeof data;
        console.log(`[Logs Debug] 200 empty for ${url} (keys: ${keys})`);
      }
      break;
    }

    allItems.push(...list);
    if (list.length < offset) break;
  }

  return allItems;
}

/**
 * Fetches attendance summaries and paginated logs only for the selected subjects.
 * Reuses a provided session token + subject list when available to avoid redundant logins.
 */
export async function fetchStudentDashboard({
  email,
  password,
  token: cachedToken,
  student: cachedStudent,
  subjects: cachedSubjects,
  selectedKeys,
}) {
  let token = cachedToken;
  let student = cachedStudent;
  let allSubjects = Array.isArray(cachedSubjects) ? cachedSubjects : null;

  if (!token || !allSubjects || !student) {
    const subjectRes = await fetchStudentSubjects(email, password);
    if (!subjectRes.ok) {
      return subjectRes;
    }
    token = subjectRes.token;
    student = subjectRes.student;
    allSubjects = subjectRes.subjects;
  }

  const keySet =
    Array.isArray(selectedKeys) && selectedKeys.length > 0
      ? new Set(selectedKeys)
      : null;

  const targetSubjects = keySet
    ? allSubjects.filter((s) => keySet.has(s.key))
    : allSubjects;

  const fetchForSubjects = async (authToken) => {
    const headers = buildAuthHeaders(authToken);
    return Promise.all(
      targetSubjects.map(async (sub) => {
        const { course, batch, division, semester, semesterSubject, subject } =
          sub.payload;

        const summaryRes = await fetch(
          `${PORTAL_ORIGIN}/api/students/attendances/details`,
          {
            method: "POST",
            headers,
            body: JSON.stringify(sub.payload),
            cache: "no-store",
          }
        );

        if (summaryRes.status === 401) {
          throw Object.assign(new Error("Unauthorized"), { isAuthError: true });
        }

        const summaryData = summaryRes.ok ? await summaryRes.json() : {};
        const totalCount = Number(summaryData.total || 0);

        let rawLogs = [];
        if (totalCount > 0) {
          const candidateBases = [
            `${PORTAL_ORIGIN}/api/courses/${course}/batches/${batch}/divisions/${division}/semesters/${semester}/subjects/${semesterSubject}/attendances/students/current/attendances`,
            ...(subject !== semesterSubject
              ? [
                  `${PORTAL_ORIGIN}/api/courses/${course}/batches/${batch}/divisions/${division}/semesters/${semester}/subjects/${subject}/attendances/students/current/attendances`,
                ]
              : []),
          ];

          for (const base of candidateBases) {
            const items = await fetchSubjectLogs(base, headers, totalCount);
            if (items.length > 0) {
              rawLogs = items;
              break;
            }
          }
        }

        return {
          key: sub.key,
          code: sub.code,
          name: sub.name,
          present: Number(summaryData.totalPresent || 0),
          total: totalCount,
          percentage: Number(summaryData.percentage || 0),
          logs: normalizeLogs(rawLogs),
        };
      })
    );
  };

  try {
    let subjectResults;
    try {
      subjectResults = await fetchForSubjects(token);
    } catch (err) {
      // If cached token expired, re-authenticate once seamlessly
      if (err?.isAuthError && cachedToken) {
        const freshAuth = await loginStudent(email, password);
        if (!freshAuth.ok) {
          return { ok: false, status: freshAuth.status || 401, error: freshAuth.error };
        }
        token = freshAuth.token;
        subjectResults = await fetchForSubjects(token);
      } else {
        throw err;
      }
    }

    const totalPresent = subjectResults.reduce((sum, s) => sum + s.present, 0);
    const totalClasses = subjectResults.reduce((sum, s) => sum + s.total, 0);
    const overallPct = totalClasses
      ? Number(((totalPresent / totalClasses) * 100).toFixed(2))
      : 0;

    return {
      ok: true,
      token,
      student,
      availableSubjects: allSubjects,
      subjects: subjectResults,
      totalPresent,
      totalClasses,
      overallPct,
    };
  } catch (err) {
    return { ok: false, status: 500, error: err.message };
  }
}
