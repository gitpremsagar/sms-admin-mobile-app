import { memo, useCallback, useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { FlashList } from "@shopify/flash-list";
import * as Haptics from "expo-haptics";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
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
  fetchDailyAttendance,
  saveDailyAttendance,
} from "@/lib/student-attendance-api";
import {
  todayDateString,
  type DailyRosterStudent,
  type StudentAttendanceStatus,
} from "@/lib/types/student-attendance";

type StudentRow = DailyRosterStudent & {
  draftStatus: StudentAttendanceStatus;
};

const RosterRow = memo(function RosterRow({
  item,
  canSave,
  onToggle,
}: {
  item: StudentRow;
  canSave: boolean;
  onToggle: (id: string, status: StudentAttendanceStatus) => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowInfo}>
        <Text style={styles.roll}>{item.rollNumber}</Text>
        <Text style={styles.name}>{item.name}</Text>
      </View>
      <View style={styles.toggleGroup}>
        <Pressable
          disabled={!canSave}
          style={[
            styles.toggle,
            item.draftStatus === "PRESENT" && styles.togglePresent,
          ]}
          onPress={() => onToggle(item.id, "PRESENT")}
        >
          <Text
            style={[
              styles.toggleText,
              item.draftStatus === "PRESENT" && styles.toggleTextActive,
            ]}
          >
            P
          </Text>
        </Pressable>
        <Pressable
          disabled={!canSave}
          style={[
            styles.toggle,
            item.draftStatus === "ABSENT" && styles.toggleAbsent,
          ]}
          onPress={() => onToggle(item.id, "ABSENT")}
        >
          <Text
            style={[
              styles.toggleText,
              item.draftStatus === "ABSENT" && styles.toggleTextActive,
            ]}
          >
            A
          </Text>
        </Pressable>
      </View>
    </View>
  );
});

export default function TakeStudentAttendanceScreen() {
  const queryClient = useQueryClient();
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(todayDateString());
  const [rows, setRows] = useState<StudentRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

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

  const rosterQuery = useQuery({
    queryKey: queryKeys.dailyAttendance(classId, date),
    queryFn: () => fetchDailyAttendance(classId, date),
    enabled: Boolean(classId && date),
  });

  useEffect(() => {
    if (!rosterQuery.data) {
      return;
    }
    setRows(
      rosterQuery.data.students.map((student) => ({
        ...student,
        draftStatus: student.status ?? "PRESENT",
      })),
    );
  }, [rosterQuery.data]);

  const today = todayDateString();
  const isFutureDate = date > today;
  const canSave =
    Boolean(rosterQuery.data) &&
    !rosterQuery.data?.isHoliday &&
    !isFutureDate &&
    rows.length > 0 &&
    !saving;

  const setStudentStatus = useCallback(
    (studentId: string, status: StudentAttendanceStatus) => {
      setRows((current) =>
        current.map((row) =>
          row.id === studentId ? { ...row, draftStatus: status } : row,
        ),
      );
    },
    [],
  );

  async function handleSave() {
    if (!classId) {
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await saveDailyAttendance(
        classId,
        date,
        rows.map((row) => ({
          studentId: row.id,
          status: row.draftStatus,
        })),
      );
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dailyAttendance(classId, date),
      });
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  if (classesQuery.isLoading) {
    return <LoadingState />;
  }

  if (classesQuery.isError || !classesQuery.data) {
    return (
      <ErrorState
        message="Could not load classes"
        onRetry={() => void classesQuery.refetch()}
      />
    );
  }

  if (classesQuery.data.length === 0) {
    return (
      <Screen>
        <EmptyState title="No classes" message="Create a class first." />
      </Screen>
    );
  }

  return (
    <Screen padded={false} contentContainerStyle={styles.screen}>
      <View style={styles.controls}>
        <Text style={styles.label}>Class</Text>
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
        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholderTextColor={colors.textMuted}
        />
      </View>

      {rosterQuery.isLoading ? <LoadingState /> : null}
      {rosterQuery.isError ? (
        <ErrorState
          message={
            rosterQuery.error instanceof Error
              ? rosterQuery.error.message
              : "Failed to load roster"
          }
          onRetry={() => void rosterQuery.refetch()}
        />
      ) : null}

      {rosterQuery.data ? (
        <View style={styles.body}>
          <Card
            title={`Take Attendance — ${rosterQuery.data.className}`}
            description={`Date: ${date}`}
          >
            {rosterQuery.data.isHoliday ? (
              <Text style={styles.alert}>This date is a holiday.</Text>
            ) : null}
            {isFutureDate ? (
              <Text style={styles.alert}>Future dates cannot be marked.</Text>
            ) : null}
            {saveError ? <Text style={styles.error}>{saveError}</Text> : null}
            <View style={styles.actions}>
              <Button
                title="Mark all present"
                variant="outline"
                size="sm"
                disabled={!canSave}
                onPress={() =>
                  setRows((current) =>
                    current.map((row) => ({
                      ...row,
                      draftStatus: "PRESENT" as const,
                    })),
                  )
                }
              />
              <Button
                title={saving ? "Saving..." : "Save attendance"}
                size="sm"
                disabled={!canSave}
                onPress={() => void handleSave()}
              />
            </View>
          </Card>

          <View style={styles.listWrap}>
            <FlashList
              data={rows}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <RosterRow
                  item={item}
                  canSave={canSave}
                  onToggle={setStudentStatus}
                />
              )}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              ListEmptyComponent={
                <Text style={styles.empty}>No active students in this class.</Text>
              }
            />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, paddingBottom: spacing.xxl },
  controls: { padding: spacing.lg, gap: spacing.sm },
  label: { ...typography.caption, color: colors.textMuted, fontWeight: "500" },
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
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
  },
  body: { paddingHorizontal: spacing.lg, gap: spacing.lg, flex: 1 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  alert: { color: colors.warning, ...typography.body },
  error: { color: colors.danger, ...typography.body },
  listWrap: {
    minHeight: 280,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: spacing.md,
    gap: spacing.md,
  },
  rowInfo: { flex: 1, gap: 2 },
  roll: { ...typography.caption, color: colors.textMuted },
  name: { ...typography.label, color: colors.text },
  toggleGroup: { flexDirection: "row", gap: spacing.sm },
  toggle: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  togglePresent: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  toggleAbsent: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  toggleText: { fontWeight: "700", color: colors.text },
  toggleTextActive: { color: colors.textInverse },
  separator: { height: 1, backgroundColor: colors.border },
  empty: {
    padding: spacing.lg,
    color: colors.textMuted,
    textAlign: "center",
  },
});
