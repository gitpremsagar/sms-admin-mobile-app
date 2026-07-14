import { useMemo, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FlashList } from "@shopify/flash-list";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/components/ui/Button";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/ui/Screen";
import { colors, radii, spacing, typography } from "@/constants/theme";
import { href } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-client";
import { fetchClasses } from "@/lib/classes-api";
import { deleteStudent, fetchStudents } from "@/lib/students-api";
import type { Student } from "@/lib/types/student";
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus";

export default function StudentsListScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("all");
  useRefreshOnFocus(queryKeys.students);

  const studentsQuery = useQuery({
    queryKey: queryKeys.students,
    queryFn: fetchStudents,
  });
  const classesQuery = useQuery({
    queryKey: queryKeys.classes,
    queryFn: fetchClasses,
  });

  const remove = useMutation({
    mutationFn: deleteStudent,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.students });
    },
  });

  const filtered = useMemo(() => {
    const list = studentsQuery.data ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((student) => {
      const matchesClass =
        classFilter === "all" || student.classId === classFilter;
      const matchesSearch =
        !q ||
        student.name.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q) ||
        student.studentRollNumber.toLowerCase().includes(q);
      return matchesClass && matchesSearch;
    });
  }, [studentsQuery.data, search, classFilter]);

  function confirmDelete(student: Student) {
    Alert.alert("Delete student", `Remove ${student.name}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => remove.mutate(student.id),
      },
    ]);
  }

  if (studentsQuery.isLoading) {
    return <LoadingState />;
  }

  if (studentsQuery.isError || !studentsQuery.data) {
    return (
      <ErrorState
        message={
          studentsQuery.error instanceof Error
            ? studentsQuery.error.message
            : "Failed to load students"
        }
        onRetry={() => void studentsQuery.refetch()}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["left", "right"]}>
      <View style={styles.toolbar}>
        <Button
          title="Add"
          size="sm"
          onPress={() => router.push(href("/(tabs)/students/add"))}
        />
        <Button
          title="Import"
          size="sm"
          variant="outline"
          onPress={() => router.push(href("/(tabs)/students/import"))}
        />
        <Button
          title="Take"
          size="sm"
          variant="outline"
          onPress={() => router.push(href("/(tabs)/students/attendance/take"))}
        />
        <Button
          title="Register"
          size="sm"
          variant="outline"
          onPress={() =>
            router.push(href("/(tabs)/students/attendance/register"))
          }
        />
      </View>

      <View style={styles.filters}>
        <TextInput
          style={styles.search}
          placeholder="Search name, email, roll..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        <View style={styles.classChips}>
          <Pressable
            style={[styles.chip, classFilter === "all" && styles.chipActive]}
            onPress={() => setClassFilter("all")}
          >
            <Text
              style={[
                styles.chipText,
                classFilter === "all" && styles.chipTextActive,
              ]}
            >
              All
            </Text>
          </Pressable>
          {(classesQuery.data ?? []).map((c) => (
            <Pressable
              key={c.id}
              style={[styles.chip, classFilter === c.id && styles.chipActive]}
              onPress={() => setClassFilter(c.id)}
            >
              <Text
                style={[
                  styles.chipText,
                  classFilter === c.id && styles.chipTextActive,
                ]}
              >
                {c.className}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <FlashList
        data={filtered}
        refreshing={studentsQuery.isRefetching}
        onRefresh={() => void studentsQuery.refetch()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <EmptyState title="No students" message="Try a different filter." />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              router.push(href(`/(tabs)/students/${item.id}/edit`))
            }
            onLongPress={() => confirmDelete(item)}
          >
            <View style={styles.rowMain}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>
                Roll {item.studentRollNumber} · {item.className}
              </Text>
              <Text style={styles.meta}>{item.email}</Text>
            </View>
            <Text style={styles.edit}>Edit</Text>
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  toolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  filters: { padding: spacing.lg, gap: spacing.sm },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
  },
  classChips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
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
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  row: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  rowMain: { flex: 1, gap: 2 },
  name: { ...typography.label, fontSize: 16, color: colors.text },
  meta: { ...typography.caption, color: colors.textMuted },
  edit: { ...typography.label, color: colors.schoolNavy },
  separator: { height: spacing.sm },
});
