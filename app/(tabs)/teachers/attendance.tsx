import { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FlashList } from "@shopify/flash-list";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatCard } from "@/components/ui/Badge";
import { YearMonthFilter } from "@/components/filters/YearMonthFilter";
import {
  ErrorState,
  LoadingState,
  Screen,
} from "@/components/ui/Screen";
import { colors, DAY_NAMES, MONTH_NAMES, spacing, typography } from "@/constants/theme";
import {
  bulkPunchIn,
  bulkPunchOut,
  declareHoliday,
  fetchAttendanceRegister,
  markAbsent,
  punchIn,
  punchOut,
  removeHoliday,
  undoAttendance,
} from "@/lib/attendance-api";
import { queryKeys } from "@/lib/query-client";
import {
  formatDate,
  formatPunchTime,
  getCellSymbol,
  getCurrentTimeValue,
  getPunchTimeInputValue,
  getTeacherSummary,
  isSunday,
  recordKey,
  todayDateString,
  type RegisterTeacher,
} from "@/lib/types/attendance";

type CellTarget = {
  teacher: RegisterTeacher;
  date: string;
  day: number;
};

export default function TeacherAttendanceScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [draftYear, setDraftYear] = useState(year);
  const [draftMonth, setDraftMonth] = useState(month);
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [cellTarget, setCellTarget] = useState<CellTarget | null>(null);
  const [timeInput, setTimeInput] = useState(getCurrentTimeValue());
  const [bulkDate, setBulkDate] = useState(todayDateString());
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.teacherAttendance(year, month),
    queryFn: () => fetchAttendanceRegister(year, month),
  });

  useEffect(() => {
    if (!query.data?.teachers.length) {
      return;
    }
    if (!query.data.teachers.some((t) => t.id === selectedTeacherId)) {
      setSelectedTeacherId(query.data.teachers[0].id);
    }
  }, [query.data, selectedTeacherId]);

  const selectedTeacher = useMemo(
    () => query.data?.teachers.find((t) => t.id === selectedTeacherId),
    [query.data, selectedTeacherId],
  );

  const holidaySet = useMemo(
    () => new Set(query.data?.holidays ?? []),
    [query.data?.holidays],
  );
  const declaredHolidaySet = useMemo(
    () => new Set(query.data?.declaredHolidays ?? []),
    [query.data?.declaredHolidays],
  );

  async function refresh() {
    await queryClient.invalidateQueries({
      queryKey: queryKeys.teacherAttendance(year, month),
    });
  }

  async function runAction(action: () => Promise<unknown>) {
    setBusy(true);
    setActionError(null);
    try {
      await action();
      setCellTarget(null);
      await refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  if (query.isLoading) {
    return <LoadingState />;
  }

  if (query.isError || !query.data) {
    return (
      <ErrorState
        message={
          query.error instanceof Error
            ? query.error.message
            : "Failed to load attendance"
        }
        onRetry={() => void query.refetch()}
      />
    );
  }

  const register = query.data;
  const summary = selectedTeacher
    ? getTeacherSummary(register, selectedTeacher.id)
    : null;

  const firstDayOfMonth = new Date(register.year, register.month - 1, 1).getDay();
  const cellRecord = cellTarget
    ? register.records[recordKey(cellTarget.teacher.id, cellTarget.date)]
    : undefined;

  return (
    <Screen
      refreshing={query.isRefetching}
      onRefresh={() => void query.refetch()}
    >
      <Card title="Teacher attendance">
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
      </Card>

      <Card title="Bulk actions" description="Punch all teachers for a date">
        <TextInput
          style={styles.input}
          value={bulkDate}
          onChangeText={setBulkDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.textMuted}
        />
        <View style={styles.rowActions}>
          <Button
            title="Bulk punch in"
            size="sm"
            onPress={() =>
              void runAction(() => bulkPunchIn({ date: bulkDate }))
            }
            disabled={busy}
          />
          <Button
            title="Bulk punch out"
            size="sm"
            variant="outline"
            onPress={() =>
              void runAction(() => bulkPunchOut({ date: bulkDate }))
            }
            disabled={busy}
          />
        </View>
      </Card>

      {selectedTeacher && summary ? (
        <Card title={selectedTeacher.name}>
          <FlashList
            data={register.teachers}
            horizontal
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: spacing.sm }}
            renderItem={({ item }) => (
              <Pressable
                style={[
                  styles.teacherChip,
                  item.id === selectedTeacherId && styles.teacherChipActive,
                ]}
                onPress={() => setSelectedTeacherId(item.id)}
              >
                <Text
                  style={[
                    styles.teacherChipText,
                    item.id === selectedTeacherId && styles.teacherChipTextActive,
                  ]}
                >
                  {item.name}
                </Text>
              </Pressable>
            )}
          />
          <Text style={styles.monthLabel}>
            {MONTH_NAMES[register.month - 1]} {register.year}
          </Text>
          <View style={styles.stats}>
            <StatCard label="Present" value={String(summary.present)} tone="success" />
            <StatCard label="Absent" value={String(summary.absent)} tone="danger" />
            <StatCard label="Late" value={String(summary.latePunchIn)} tone="warning" />
            <StatCard label="Half day" value={String(summary.halfDay)} tone="violet" />
          </View>

          <View style={styles.weekHeader}>
            {DAY_NAMES.map((d) => (
              <Text key={d} style={styles.weekDay}>
                {d}
              </Text>
            ))}
          </View>
          <View style={styles.calendar}>
            {Array.from({ length: firstDayOfMonth }, (_, i) => (
              <View key={`blank-${i}`} style={styles.dayBlank} />
            ))}
            {Array.from({ length: register.daysInMonth }, (_, index) => {
              const day = index + 1;
              const date = formatDate(register.year, register.month, day);
              const symbol = getCellSymbol(
                date,
                register.holidays,
                register.records[recordKey(selectedTeacher.id, date)],
              );
              const sunday = isSunday(date);
              const declared = declaredHolidaySet.has(date);
              return (
                <Pressable
                  key={date}
                  style={[
                    styles.dayCell,
                    holidaySet.has(date) && styles.dayHoliday,
                    symbol === "A" && styles.dayAbsent,
                  ]}
                  onPress={() => {
                    setCellTarget({ teacher: selectedTeacher, date, day });
                    setTimeInput(
                      getPunchTimeInputValue(
                        register.records[recordKey(selectedTeacher.id, date)]
                          ?.punchIn ?? null,
                      ),
                    );
                    setActionError(null);
                  }}
                  onLongPress={() => {
                    if (sunday) {
                      return;
                    }
                    void runAction(async () => {
                      if (declared) {
                        await removeHoliday(date);
                      } else {
                        await declareHoliday(date);
                      }
                    });
                  }}
                >
                  <Text style={styles.dayNum}>{day}</Text>
                  <Text
                    style={[
                      styles.daySymbol,
                      symbol === "P" && { color: colors.success },
                      symbol === "A" && { color: colors.danger },
                      symbol === "IP" && { color: colors.info },
                      symbol === "H" && { color: colors.violet },
                    ]}
                  >
                    {symbol}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={styles.hint}>
            Tap a day for actions. Long-press a weekday to toggle holiday.
          </Text>
        </Card>
      ) : (
        <Card>
          <Text style={styles.muted}>No teachers found.</Text>
        </Card>
      )}

      <Modal visible={Boolean(cellTarget)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {cellTarget ? (
              <>
                <Text style={styles.modalTitle}>
                  {cellTarget.teacher.name} · Day {cellTarget.day}
                </Text>
                <Text style={styles.muted}>
                  Status:{" "}
                  {formatPunchTime(cellRecord?.punchIn ?? null)} /{" "}
                  {formatPunchTime(cellRecord?.punchOut ?? null)} (
                  {cellRecord?.status ?? "unmarked"})
                </Text>
                <TextInput
                  style={styles.input}
                  value={timeInput}
                  onChangeText={setTimeInput}
                  placeholder="HH:mm"
                  placeholderTextColor={colors.textMuted}
                />
                {actionError ? <Text style={styles.error}>{actionError}</Text> : null}
                <View style={styles.rowActions}>
                  <Button
                    title="Punch in"
                    size="sm"
                    disabled={busy}
                    onPress={() =>
                      void runAction(() =>
                        punchIn({
                          teacherId: cellTarget.teacher.id,
                          date: cellTarget.date,
                          time: timeInput,
                        }),
                      )
                    }
                  />
                  <Button
                    title="Punch out"
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onPress={() =>
                      void runAction(() =>
                        punchOut({
                          teacherId: cellTarget.teacher.id,
                          date: cellTarget.date,
                          time: timeInput,
                        }),
                      )
                    }
                  />
                  <Button
                    title="Absent"
                    size="sm"
                    variant="danger"
                    disabled={busy}
                    onPress={() =>
                      void runAction(() =>
                        markAbsent({
                          teacherId: cellTarget.teacher.id,
                          date: cellTarget.date,
                        }),
                      )
                    }
                  />
                  <Button
                    title="Undo"
                    size="sm"
                    variant="secondary"
                    disabled={busy}
                    onPress={() =>
                      void runAction(() =>
                        undoAttendance({
                          teacherId: cellTarget.teacher.id,
                          date: cellTarget.date,
                        }),
                      )
                    }
                  />
                </View>
                <Button
                  title="Close"
                  variant="outline"
                  onPress={() => setCellTarget(null)}
                />
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  rowActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  teacherChip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    marginRight: spacing.sm,
  },
  teacherChipActive: {
    borderColor: colors.schoolNavy,
    backgroundColor: `${colors.schoolNavy}12`,
  },
  teacherChipText: { ...typography.caption, color: colors.text },
  teacherChipTextActive: { color: colors.schoolNavy, fontWeight: "600" },
  monthLabel: { ...typography.label, color: colors.textMuted, marginTop: spacing.md },
  stats: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  weekHeader: {
    flexDirection: "row",
    marginTop: spacing.md,
  },
  weekDay: {
    width: `${100 / 7}%`,
    textAlign: "center",
    ...typography.caption,
    color: colors.textMuted,
  },
  calendar: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayBlank: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
  },
  dayCell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    marginBottom: 2,
  },
  dayHoliday: { backgroundColor: colors.holidayBg },
  dayAbsent: { backgroundColor: colors.dangerBg },
  dayNum: { ...typography.caption, color: colors.textMuted },
  daySymbol: { ...typography.label, fontWeight: "700" },
  hint: { ...typography.caption, color: colors.textMuted },
  muted: { ...typography.body, color: colors.textMuted },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "#00000066",
    justifyContent: "center",
    padding: spacing.lg,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalTitle: { ...typography.heading, color: colors.text },
  error: { ...typography.body, color: colors.danger },
});
