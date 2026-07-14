import { apiFetch } from "@/lib/api";
import type {
  StudentAttendanceDaily,
  StudentAttendanceRecord,
  StudentAttendanceRegister,
  StudentAttendanceStatus,
} from "@/lib/types/student-attendance";

const BASE = "/api/student-attendance";

export async function fetchDailyAttendance(
  classId: string,
  date: string,
): Promise<StudentAttendanceDaily> {
  const params = new URLSearchParams({ classId, date });
  const data = await apiFetch<{ roster: StudentAttendanceDaily }>(
    `${BASE}/daily?${params}`,
  );
  return data.roster;
}

export async function fetchAttendanceRegister(
  classId: string,
  year: number,
  month: number,
): Promise<StudentAttendanceRegister> {
  const params = new URLSearchParams({
    classId,
    year: String(year),
    month: String(month),
  });
  const data = await apiFetch<{ register: StudentAttendanceRegister }>(
    `${BASE}/register?${params}`,
  );
  return data.register;
}

export async function saveDailyAttendance(
  classId: string,
  date: string,
  entries: { studentId: string; status: StudentAttendanceStatus }[],
): Promise<void> {
  await apiFetch(`${BASE}/save`, {
    method: "POST",
    body: JSON.stringify({ classId, date, entries }),
  });
}

export async function markStudentAttendance(
  classId: string,
  studentId: string,
  date: string,
  status: StudentAttendanceStatus,
): Promise<StudentAttendanceRecord> {
  const data = await apiFetch<{ record: StudentAttendanceRecord }>(`${BASE}/mark`, {
    method: "POST",
    body: JSON.stringify({ classId, studentId, date, status }),
  });
  return data.record;
}

export async function undoStudentAttendance(
  classId: string,
  studentId: string,
  date: string,
): Promise<void> {
  const params = new URLSearchParams({ studentId, date, classId });
  await apiFetch(`${BASE}/record?${params}`, { method: "DELETE" });
}
