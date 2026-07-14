import { apiFetch } from "@/lib/api";
import type {
  FeeRegister,
  FeeReport,
  UpdateFeePaymentInput,
} from "@/lib/types/fees";

export async function fetchFeeRegister(
  financialYearStart: number,
  classId?: string,
): Promise<FeeRegister> {
  const params = new URLSearchParams({
    financialYearStart: String(financialYearStart),
  });
  if (classId) {
    params.set("classId", classId);
  }
  const data = await apiFetch<{ register: FeeRegister }>(
    `/api/fees/register?${params}`,
  );
  return data.register;
}

export async function fetchFeeReport(
  financialYearStart: number,
): Promise<FeeReport> {
  const params = new URLSearchParams({
    financialYearStart: String(financialYearStart),
  });
  const data = await apiFetch<{ report: FeeReport }>(
    `/api/fees/report?${params}`,
  );
  return data.report;
}

export async function updateFeePayment(
  input: UpdateFeePaymentInput,
): Promise<void> {
  await apiFetch("/api/fees/payments", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}
