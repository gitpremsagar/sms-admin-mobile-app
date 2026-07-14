import { apiFetch } from "@/lib/api";
import type { SalaryRegister } from "@/lib/types/salary";

export async function fetchSalaryRegister(
  year: number,
  month: number,
): Promise<SalaryRegister> {
  const params = new URLSearchParams({
    year: String(year),
    month: String(month),
  });
  const data = await apiFetch<{ register: SalaryRegister }>(
    `/api/salary/register?${params}`,
  );
  return data.register;
}
