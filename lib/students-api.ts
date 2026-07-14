import { apiFetch } from "@/lib/api";
import type {
  CreateStudentInput,
  Student,
  StudentImportSummary,
  UpdateStudentInput,
} from "@/lib/types/student";

export async function fetchStudents(): Promise<Student[]> {
  const data = await apiFetch<{ students: Student[] }>("/api/students");
  return data.students;
}

export async function fetchStudent(id: string): Promise<Student> {
  const data = await apiFetch<{ student: Student }>(`/api/students/${id}`);
  return data.student;
}

export async function createStudent(input: CreateStudentInput): Promise<Student> {
  const data = await apiFetch<{ student: Student }>("/api/students", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.student;
}

export async function updateStudent(
  id: string,
  input: UpdateStudentInput,
): Promise<Student> {
  const data = await apiFetch<{ student: Student }>(`/api/students/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return data.student;
}

export async function deleteStudent(id: string): Promise<void> {
  await apiFetch(`/api/students/${id}`, { method: "DELETE" });
}

export async function importStudents(
  csvContent: string,
): Promise<StudentImportSummary> {
  const data = await apiFetch<{ summary: StudentImportSummary }>(
    "/api/students/import",
    {
      method: "POST",
      body: JSON.stringify({ csvContent }),
    },
  );
  return data.summary;
}
