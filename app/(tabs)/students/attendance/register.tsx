import { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FlashList } from "@shopify/flash-list";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { YearMonthFilter } from "@/components/filters/YearMonthFilter";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
} from "@/components/ui/Screen";
import { colors, radii, spacing, typography } from "@/constants/theme";
import { fetchClasses } from "@/lib/classes-api";
import { queryKeys } from "@/lib/query-client";
import {
  fetchAttendanceRegister,
  markStudentAttendance,
  undoStudentAttendance,
} from "@/lib/student-attendance-api";
import {
  formatDate,
  getCellSymbol,
  recordKey,
  todayDateString,
  type RegisterStudent,
} from "@/lib/types/student-attendance";

const CELL_SIZE = 36;

type SelectedCell = {
  student: RegisterStudent;
  date: string;
  dateLabel: string;
};

const RegisterRow = memo(function RegisterRow({
  student,
  daysInMonth,
  year,
  month,
  holidaySet,
  records,
  summaries,
  onCellPress,
}: {
  student: RegisterStudent;
  daysInMonth: number;
  year: number;
  month: number;
  holidaySet: Set<string>;
  records: Record<string, { status: "PRESENT" | "ABSENT" }>;
  summaries: Record<string, { present: number; absent: number }>;
  onCellPress: (student: RegisterStudent, date: string, day: number) => void;
}) {
  const summary = summaries[student.id];

  return (
    <View style={styles.registerRow}>
      <View style={styles.fixedCol}>
        <Text style={styles.roll}>{student.rollNumber}</Text>
        <Text style={styles.studentName} numberOfLines={1}>
          {student.name}
        </Text>
        <Text style={styles.totals}>
          P:{summary?.present ?? 0} A:{summary?.absent ?? 0}
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.dayRow}>
          {Array.from({ length: daysInMonth }, (_, index) => {
            const day = index + 1;
            const date = formatDate(year, month, day);
            const isHoliday = holidaySet.has(date);
            const symbol = getCellSymbol(isHoliday, records[recordKey(student.id, date)]);
            return (
              <Pressable
                key={date}
                style={[
                  styles.cell,
                  symbol === "P" && styles.cellPresent,
                  symbol === "A" && styles.cellAbsent,
                  symbol === "H" && styles.cellHoliday,
                ]}
                onPress={() => onCellPress(student, date, day)}
              >
                <Text style={styles.cellText}>{symbol}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
});

export default function StudentAttendanceRegisterScreen() {
  const now = new Date();
  const queryClient = useQueryClient();
  const [classId, setClassId] = useState("");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [draftYear, setDraftYear] = useState(year);
  const [draftMonth, setDraftMonth] = useState(month);
  const [selectedCell, setSelectedCell] = useState<SelectedCell | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const classesQuery = useQuery({
    queryKey: queryKeys.classes,
    queryFn: fetchClasses,
  });

  useEffect(() => {
    if (!classesQuery.data?.length) {
      return;
    }
    if (!classesQuery.data.some((c) => c.id === classId)) {
      setClassId(classesQuery.data[0].id);
    }
  }, [classesQuery.data, classId]);

  const registerQuery = useQuery({
    queryKey: queryKeys.attendanceRegister(classId, year, month),
    queryFn: () => fetchAttendanceRegister(classId, year, month),
    enabled: Boolean(classId),
  });

  const holidaySet = useMemo(
    () => new Set(registerQuery.data?.holidays ?? []),
    [registerQuery.data?.holidays],
  );

  const handleCellPress = useCallback(
    (student: RegisterStudent, date: string, day: number) => {
      setSelectedCell({
        student,
        date,
        dateLabel: `${day}/${month}/${year}`,
      });
      setError(null);
    },
    [month, year],
  );

  async function runMark(status: "PRESENT" | "ABSENT") {
    if (!selectedCell || !classId) {
      return;
    }
    if (selectedCell.date > todayDateString()) {
      setError("Future dates cannot be marked.");
      return;
    }
    if (holidaySet.has(selectedCell.date)) {
      setError("Cannot mark attendance on a holiday.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await markStudentAttendance(
        classId,
        selectedCell.student.id,
        selectedCell.date,
        status,
      );
      setSelectedCell(null);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.attendanceRegister(classId, year, month),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to mark");
    } finally {
      setBusy(false);
    }
  }

  async function runUndo() {
    if (!selectedCell || !classId) {
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await undoStudentAttendance(
        classId,
        selectedCell.student.id,
        selectedCell.date,
      );
      setSelectedCell(null);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.attendanceRegister(classId, year, month),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to undo");
    } finally {
      setBusy(false);
    }
  }

  if (classesQuery.isLoading) {
    return <LoadingState />;
  }

  if (!classesQuery.data?.length) {
    return (
      <Screen>
        <EmptyState title="No classes" message="Create a class first." />
      </Screen>
    );
  }

  return (
    <Screen padded={false} contentContainerStyle={styles.screen}>
      <View style={styles.controls}>
        <View style={styles.chips}>
          {classesQuery.data.map((c) => (
            <Pressable
              key={c.id}
              style={[styles.chip, classId === c.id && styles.chipActive]}
              onPress={() => setClassId(c.id)}
            >
              <Text
                style={[
                  styles.chipText,
                  classId === c.id && styles.chipTextActive,
                ]}
              >
                {c.className}
              </Text>
            </Pressable>
          ))}
        </View>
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

      {registerQuery.isLoading ? <LoadingState /> : null}
      {registerQuery.isError ? (
        <ErrorState
          message={
            registerQuery.error instanceof Error
              ? registerQuery.error.message
              : "Failed to load register"
          }
          onRetry={() => void registerQuery.refetch()}
        />
      ) : null}

      {registerQuery.data ? (
        <View style={styles.listWrap}>
          <Card
            title={registerQuery.data.className}
            description="Tap a cell to mark Present / Absent or undo"
          >
            <Text style={styles.muted}>
              Swipe horizontally on each row to see all days.
            </Text>
          </Card>
          <FlashList
            data={registerQuery.data.students}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <EmptyState title="No students" message="No roster for this class." />
            }
            renderItem={({ item }) => (
              <RegisterRow
                student={item}
                daysInMonth={registerQuery.data.daysInMonth}
                year={registerQuery.data.year}
                month={registerQuery.data.month}
                holidaySet={holidaySet}
                records={registerQuery.data.records}
                summaries={registerQuery.data.summaries}
                onCellPress={handleCellPress}
              />
            )}
          />
        </View>
      ) : null}

      <Modal visible={Boolean(selectedCell)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            {selectedCell ? (
              <>
                <Text style={styles.modalTitle}>{selectedCell.student.name}</Text>
                <Text style={styles.muted}>{selectedCell.dateLabel}</Text>
                {error ? <Text style={styles.error}>{error}</Text> : null}
                <View style={styles.actions}>
                  <Button
                    title="Present"
                    size="sm"
                    disabled={busy}
                    onPress={() => void runMark("PRESENT")}
                  />
                  <Button
                    title="Absent"
                    size="sm"
                    variant="danger"
                    disabled={busy}
                    onPress={() => void runMark("ABSENT")}
                  />
                  <Button
                    title="Undo"
                    size="sm"
                    variant="secondary"
                    disabled={busy}
                    onPress={() => void runUndo()}
                  />
                </View>
                <Button
                  title="Close"
                  variant="outline"
                  onPress={() => setSelectedCell(null)}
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
  screen: { flexGrow: 1, paddingBottom: spacing.xxl },
  controls: { padding: spacing.lg, gap: spacing.md },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.surface,
  },
  chipActive: {
    borderColor: colors.schoolNavy,
    backgroundColor: `${colors.schoolNavy}12`,
  },
  chipText: { ...typography.caption, color: colors.text },
  chipTextActive: { color: colors.schoolNavy, fontWeight: "600" },
  listWrap: { paddingHorizontal: spacing.lg, gap: spacing.md, flex: 1 },
  list: { paddingBottom: spacing.xxl },
  registerRow: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    marginBottom: spacing.sm,
    overflow: "hidden",
  },
  fixedCol: {
    width: 110,
    padding: spacing.sm,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    gap: 2,
  },
  roll: { ...typography.caption, color: colors.textMuted },
  studentName: { ...typography.label, color: colors.text },
  totals: { ...typography.caption, color: colors.textMuted },
  dayRow: { flexDirection: "row", padding: spacing.sm, gap: 4 },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  cellPresent: { backgroundColor: colors.successBg },
  cellAbsent: { backgroundColor: colors.dangerBg },
  cellHoliday: { backgroundColor: colors.holidayBg },
  cellText: { ...typography.label, fontWeight: "700" },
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
  muted: { ...typography.body, color: colors.textMuted },
  error: { ...typography.body, color: colors.danger },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
});
