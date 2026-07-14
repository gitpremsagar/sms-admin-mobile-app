import { apiFetch } from "@/lib/api";
import type {
  AttendanceRecord,
  AttendanceRegister,
  BulkPunchInput,
  BulkPunchSummary,
  TeacherDateInput,
} from "@/lib/types/attendance";

export async function fetchAttendanceRegister(
  year: number,
  month: number,
): Promise<AttendanceRegister> {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  });
  const data = await apiFetch<{ register: AttendanceRegister }>(
    `/api/attendance/register?${params}`,
  );
  return data.register;
}

export async function punchIn(input: TeacherDateInput): Promise<AttendanceRecord> {
  const data = await apiFetch<{ record: AttendanceRecord }>(
    "/api/attendance/punch-in",
    { method: "POST", body: JSON.stringify(input) },
  );
  return data.record;
}

export async function punchOut(input: TeacherDateInput): Promise<AttendanceRecord> {
  const data = await apiFetch<{ record: AttendanceRecord }>(
    "/api/attendance/punch-out",
    { method: "POST", body: JSON.stringify(input) },
  );
  return data.record;
}

export async function bulkPunchIn(input: BulkPunchInput): Promise<BulkPunchSummary> {
  const data = await apiFetch<{ summary: BulkPunchSummary }>(
    "/api/attendance/bulk-punch-in",
    { method: "POST", body: JSON.stringify(input) },
  );
  return data.summary;
}

export async function bulkPunchOut(input: BulkPunchInput): Promise<BulkPunchSummary> {
  const data = await apiFetch<{ summary: BulkPunchSummary }>(
    "/api/attendance/bulk-punch-out",
    { method: "POST", body: JSON.stringify(input) },
  );
  return data.summary;
}

export async function markAbsent(input: TeacherDateInput): Promise<AttendanceRecord> {
  const data = await apiFetch<{ record: AttendanceRecord }>(
    "/api/attendance/mark-absent",
    { method: "POST", body: JSON.stringify(input) },
  );
  return data.record;
}

export async function undoAttendance(input: TeacherDateInput): Promise<void> {
  await apiFetch("/api/attendance/record", {
    method: "DELETE",
    body: JSON.stringify(input),
  });
}

export async function declareHoliday(
  date: string,
  label?: string,
): Promise<{ date: string; label: string | null }> {
  const data = await apiFetch<{ holiday: { date: string; label: string | null } }>(
    "/api/attendance/holidays",
    {
      method: "POST",
      body: JSON.stringify({ date, ...(label ? { label } : {}) }),
    },
  );
  return data.holiday;
}

export async function removeHoliday(date: string): Promise<void> {
  await apiFetch(`/api/attendance/holidays/${date}`, { method: "DELETE" });
}
