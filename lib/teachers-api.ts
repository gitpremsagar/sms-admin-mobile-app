import { apiFetch } from "@/lib/api";
import type {
  CreateTeacherInput,
  Teacher,
  UpdateTeacherInput,
} from "@/lib/types/teacher";

export async function fetchTeachers(): Promise<Teacher[]> {
  const data = await apiFetch<{ teachers: Teacher[] }>("/api/teachers");
  return data.teachers;
}

export async function fetchTeacher(id: string): Promise<Teacher> {
  const data = await apiFetch<{ teacher: Teacher }>(`/api/teachers/${id}`);
  return data.teacher;
}

export async function createTeacher(input: CreateTeacherInput): Promise<Teacher> {
  const data = await apiFetch<{ teacher: Teacher }>("/api/teachers", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.teacher;
}

export async function updateTeacher(
  id: string,
  input: UpdateTeacherInput,
): Promise<Teacher> {
  const data = await apiFetch<{ teacher: Teacher }>(`/api/teachers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return data.teacher;
}

export async function deleteTeacher(id: string): Promise<void> {
  await apiFetch(`/api/teachers/${id}`, { method: "DELETE" });
}
