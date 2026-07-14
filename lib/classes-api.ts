import { apiFetch } from "@/lib/api";
import type {
  CreateClassInput,
  SchoolClass,
  UpdateClassInput,
} from "@/lib/types/class";

export async function fetchClasses(): Promise<SchoolClass[]> {
  const data = await apiFetch<{ classes: SchoolClass[] }>("/api/classes");
  return data.classes;
}

export async function fetchClass(id: string): Promise<SchoolClass> {
  const data = await apiFetch<{ class: SchoolClass }>(`/api/classes/${id}`);
  return data.class;
}

export async function createClass(input: CreateClassInput): Promise<SchoolClass> {
  const data = await apiFetch<{ class: SchoolClass }>("/api/classes", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.class;
}

export async function updateClass(
  id: string,
  input: UpdateClassInput,
): Promise<SchoolClass> {
  const data = await apiFetch<{ class: SchoolClass }>(`/api/classes/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return data.class;
}

export async function deleteClass(id: string): Promise<void> {
  await apiFetch(`/api/classes/${id}`, { method: "DELETE" });
}
