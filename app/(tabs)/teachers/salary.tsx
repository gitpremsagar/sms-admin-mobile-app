import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { FlashList } from "@shopify/flash-list";
import { Card } from "@/components/ui/Card";
import { YearMonthFilter } from "@/components/filters/YearMonthFilter";
import {
  ErrorState,
  LoadingState,
  Screen,
} from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { formatCurrency } from "@/lib/format";
import { queryKeys } from "@/lib/query-client";
import { fetchSalaryRegister } from "@/lib/salary-api";
import type { SalaryBreakdown } from "@/lib/types/salary";

export default function TeacherSalaryScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [draftYear, setDraftYear] = useState(year);
  const [draftMonth, setDraftMonth] = useState(month);

  const query = useQuery({
    queryKey: queryKeys.teacherSalary(year, month),
    queryFn: () => fetchSalaryRegister(year, month),
  });

  if (query.isLoading) {
    return <LoadingState />;
  }

  if (query.isError || !query.data) {
    return (
      <ErrorState
        message={
          query.error instanceof Error
            ? query.error.message
            : "Failed to load salary register"
        }
        onRetry={() => void query.refetch()}
      />
    );
  }

  return (
    <Screen
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
      padded={false}
      contentContainerStyle={styles.content}
    >
      <View style={styles.filterWrap}>
        <YearMonthFilter
          year={draftYear}
          month={draftMonth}
          onYearChange={setDraftYear}
          onMonthChange={setDraftMonth}
          onApply={() => {
            setYear(draftYear);
            setMonth(draftMonth);
          }}
          onReset={() => {
            const n = new Date();
            setDraftYear(n.getFullYear());
            setDraftMonth(n.getMonth() + 1);
            setYear(n.getFullYear());
            setMonth(n.getMonth() + 1);
          }}
        />
      </View>

      <FlashList
        data={query.data.breakdowns}
        keyExtractor={(item: SalaryBreakdown) => item.teacherId}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No salary rows for this month.</Text>
        }
        renderItem={({ item }) => (
          <Card title={item.name} style={styles.card}>
            <Text style={styles.meta}>
              {item.employeeId ? `ID ${item.employeeId} · ` : ""}
              Salary {formatCurrency(item.monthlySalary)}
            </Text>
            <View style={styles.grid}>
              <Text style={styles.cell}>Working days: {item.workingDays}</Text>
              <Text style={styles.cell}>
                Daily rate: {formatCurrency(item.dailyRate)}
              </Text>
              <Text style={styles.cell}>Present: {item.fullPresentDays}</Text>
              <Text style={styles.cell}>Half days: {item.halfDays}</Text>
              <Text style={styles.cell}>Absent: {item.absentDays}</Text>
              <Text style={styles.cell}>Unmarked: {item.unmarkedDays}</Text>
              <Text style={styles.cell}>
                Deductions: {formatCurrency(item.deductions)}
              </Text>
              <Text style={[styles.cell, styles.payable]}>
                Payable: {formatCurrency(item.calculatedSalary)}
              </Text>
            </View>
          </Card>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  filterWrap: { padding: spacing.lg },
  list: { paddingHorizontal: spacing.lg, gap: spacing.md },
  card: { marginBottom: spacing.md },
  meta: { ...typography.caption, color: colors.textMuted },
  grid: { gap: spacing.xs },
  cell: { ...typography.body, color: colors.text },
  payable: { fontWeight: "700", color: colors.schoolNavy },
  empty: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: "center",
    padding: spacing.xl,
  },
});
