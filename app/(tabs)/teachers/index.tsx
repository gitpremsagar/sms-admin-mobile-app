import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FlashList } from "@shopify/flash-list";
import { Button } from "@/components/ui/Button";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { formatCurrency } from "@/lib/format";
import { href } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-client";
import { deleteTeacher, fetchTeachers } from "@/lib/teachers-api";
import type { Teacher } from "@/lib/types/teacher";
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TeachersListScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useRefreshOnFocus(queryKeys.teachers);

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.teachers,
    queryFn: fetchTeachers,
  });

  const remove = useMutation({
    mutationFn: deleteTeacher,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
    },
  });

  function confirmDelete(teacher: Teacher) {
    Alert.alert(
      "Delete teacher",
      `Remove ${teacher.name}? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => remove.mutate(teacher.id),
        },
      ],
    );
  }

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "Failed to load teachers"}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["left", "right"]}>
      <View style={styles.toolbar}>
        <Button
          title="Add teacher"
          size="sm"
          onPress={() => router.push(href("/(tabs)/teachers/add"))}
        />
        <Button
          title="Attendance"
          size="sm"
          variant="outline"
          onPress={() => router.push(href("/(tabs)/teachers/attendance"))}
        />
        <Button
          title="Salary"
          size="sm"
          variant="outline"
          onPress={() => router.push(href("/(tabs)/teachers/salary"))}
        />
      </View>

      <FlashList
        data={data}
        refreshing={isRefetching}
        onRefresh={() => void refetch()}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <EmptyState title="No teachers" message="Add your first teacher." />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              router.push(href(`/(tabs)/teachers/${item.id}/edit`))
            }
            onLongPress={() => confirmDelete(item)}
          >
            <View style={styles.rowMain}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>{item.email}</Text>
              <Text style={styles.meta}>
                {item.employeeId ? `ID ${item.employeeId} · ` : ""}
                {formatCurrency(item.monthlySalary)}
              </Text>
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
    padding: spacing.lg,
    paddingBottom: spacing.sm,
  },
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
