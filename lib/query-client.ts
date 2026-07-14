import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
      gcTime: 5 * 60_000,
    },
  },
});

export const queryKeys = {
  teachers: ["teachers"] as const,
  teacher: (id: string) => ["teacher", id] as const,
  classes: ["classes"] as const,
  classDetail: (id: string) => ["class", id] as const,
  students: ["students"] as const,
  student: (id: string) => ["student", id] as const,
  teacherAttendance: (year: number, month: number) =>
    ["teacher-attendance", year, month] as const,
  teacherSalary: (year: number, month: number) =>
    ["teacher-salary", year, month] as const,
  dailyAttendance: (classId: string, date: string) =>
    ["daily-attendance", classId, date] as const,
  attendanceRegister: (classId: string, year: number, month: number) =>
    ["attendance-register", classId, year, month] as const,
  feeRegister: (fyStart: number, classId?: string) =>
    ["fee-register", fyStart, classId ?? "all"] as const,
  feeReport: (fyStart: number) => ["fee-report", fyStart] as const,
  notifications: ["notifications"] as const,
};
