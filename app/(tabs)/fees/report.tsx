import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/Badge";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import {
  getFinancialYearStart,
  listFinancialYearOptions,
} from "@/lib/financial-year";
import { formatCurrency } from "@/lib/format";
import { fetchFeeReport } from "@/lib/fees-api";
import { queryKeys } from "@/lib/query-client";

export default function FeeReportScreen() {
  const fyOptions = listFinancialYearOptions();
  const [financialYearStart, setFinancialYearStart] = useState(
    getFinancialYearStart(),
  );

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.feeReport(financialYearStart),
    queryFn: () => fetchFeeReport(financialYearStart),
  });

  if (isLoading) {
    return <LoadingState message="Loading fee report..." />;
  }

  if (isError || !data) {
    return (
      <Screen>
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load"}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }

  return (
    <Screen refreshing={isRefetching} onRefresh={() => void refetch()}>
      <Text style={styles.label}>Financial Year</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.fyRow}
      >
        {fyOptions.map((option) => {
          const active = financialYearStart === option.start;
          return (
            <Pressable
              key={option.start}
              style={[styles.fyChip, active && styles.fyChipActive]}
              onPress={() => setFinancialYearStart(option.start)}
            >
              <Text
                style={[styles.fyChipText, active && styles.fyChipTextActive]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Card title={`Collection — ${data.financialYearLabel}`}>
        <View style={styles.stats}>
          <StatCard
            label="Collected"
            value={formatCurrency(data.summary.totalCollected)}
            tone="success"
          />
          <StatCard
            label="Due"
            value={formatCurrency(data.summary.totalDue)}
            tone="warning"
          />
        </View>
      </Card>

      <Card title="Monthly summary">
        {data.summary.monthSummaries.map((month) => (
          <View key={month.month} style={styles.monthRow}>
            <Text style={styles.monthLabel}>{month.label}</Text>
            <Text style={styles.monthMeta}>
              Collected {formatCurrency(month.collected)} · Due{" "}
              {formatCurrency(month.due)}
            </Text>
          </View>
        ))}
      </Card>

      {data.classes.map((cls) => (
        <Card
          key={cls.classId}
          title={cls.className}
          description={`Collected ${formatCurrency(cls.totalCollected)} · Due ${formatCurrency(cls.totalDue)}`}
          style={styles.classCard}
        >
          {cls.students.slice(0, 8).map((student) => (
            <View key={student.id} style={styles.studentRow}>
              <Text style={styles.studentName}>
                {student.rollNumber} · {student.name}
              </Text>
              <Text style={styles.studentMeta}>
                Fee {formatCurrency(student.monthlyFee)}
              </Text>
            </View>
          ))}
          {cls.students.length > 8 ? (
            <Text style={styles.more}>
              +{cls.students.length - 8} more students
            </Text>
          ) : null}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm,
    fontWeight: "500",
  },
  fyRow: {
    flexGrow: 0,
    marginBottom: spacing.lg,
  },
  fyChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    backgroundColor: colors.surface,
  },
  fyChipActive: {
    backgroundColor: colors.schoolNavy,
    borderColor: colors.schoolNavy,
  },
  fyChipText: {
    ...typography.caption,
    color: colors.text,
  },
  fyChipTextActive: {
    color: colors.textInverse,
  },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  monthRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    gap: 2,
  },
  monthLabel: { ...typography.label, color: colors.text },
  monthMeta: { ...typography.caption, color: colors.textMuted },
  classCard: { marginTop: spacing.md },
  studentRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    gap: 2,
  },
  studentName: { ...typography.label, color: colors.text },
  studentMeta: { ...typography.caption, color: colors.textMuted },
  more: { ...typography.caption, color: colors.schoolNavy },
});
