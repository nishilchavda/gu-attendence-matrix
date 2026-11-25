import { NextResponse } from "next/server";
import {
  fetchStudentDashboard,
  fetchStudentSubjects,
} from "@/lib/attendance";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function POST(request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (body?.mode === "subjects") {
      const subjectData = await fetchStudentSubjects(email, password);
      return NextResponse.json(subjectData, { status: 200 });
    }

    const data = await fetchStudentDashboard({
      email,
      password,
      token: typeof body?.token === "string" ? body.token : undefined,
      student: body?.student,
      subjects: Array.isArray(body?.subjects) ? body.subjects : undefined,
      selectedKeys: Array.isArray(body?.selectedKeys)
        ? body.selectedKeys
        : undefined,
    });

    return NextResponse.json(data, { status: 200 });
  } catch (_) {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
