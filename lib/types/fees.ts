export type FeePaymentCellStatus = "PAID" | "PARTIAL" | "UNPAID" | "UPCOMING";

export type FeePaymentCell = {
  status: FeePaymentCellStatus;
  amount: number;
};

export type FeeRegisterStudent = {
  id: string;
  name: string;
  rollNumber: string;
  classId: string;
  className: string;
  monthlyFee: number;
  payments: Record<number, FeePaymentCell>;
};

export type FeeRegister = {
  financialYearStart: number;
  financialYearLabel: string;
  months: { month: number; label: string; calendarYear: number }[];
  students: FeeRegisterStudent[];
  classes: { id: string; className: string; monthlyFee: number }[];
};

export type FeeReportMonthSummary = {
  month: number;
  label: string;
  collected: number;
  due: number;
  upcomingCount: number;
};

export type FeeReportStudentRow = {
  id: string;
  name: string;
  rollNumber: string;
  monthlyFee: number;
  payments: Record<number, FeePaymentCell>;
};

export type FeeReportClassBreakdown = {
  classId: string;
  className: string;
  monthlyFee: number;
  students: FeeReportStudentRow[];
  monthTotals: Record<
    number,
    { collected: number; due: number; upcomingCount: number }
  >;
  totalCollected: number;
  totalDue: number;
};

export type FeeReport = {
  financialYearStart: number;
  financialYearLabel: string;
  months: { month: number; label: string; calendarYear: number }[];
  summary: {
    totalCollected: number;
    totalDue: number;
    monthSummaries: FeeReportMonthSummary[];
  };
  classes: FeeReportClassBreakdown[];
};

export type UpdateFeePaymentInput = {
  studentId: string;
  financialYearStart: number;
  month: number;
  amount: number;
};

export const feeStatusSymbol: Record<FeePaymentCellStatus, string> = {
  PAID: "✓",
  PARTIAL: "½",
  UNPAID: "✗",
  UPCOMING: "·",
};

export const feeCellColors: Record<
  FeePaymentCellStatus,
  { bg: string; text: string }
> = {
  PAID: { bg: "#e2efda", text: "#375623" },
  PARTIAL: { bg: "#fff2cc", text: "#7f6000" },
  UNPAID: { bg: "#fce4d6", text: "#c65911" },
  UPCOMING: { bg: "#ffffff", text: "#808080" },
};
