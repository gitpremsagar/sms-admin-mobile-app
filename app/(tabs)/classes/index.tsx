import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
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
import { colors, spacing, typography } from "@/constants/theme";
import { formatCurrency } from "@/lib/format";
import { href } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-client";
import { deleteClass, fetchClasses } from "@/lib/classes-api";
import type { SchoolClass } from "@/lib/types/class";
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus";

export default function ClassesListScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  useRefreshOnFocus(queryKeys.classes);

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.classes,
    queryFn: fetchClasses,
  });

  const remove = useMutation({
    mutationFn: deleteClass,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.classes });
    },
  });

  function confirmDelete(item: SchoolClass) {
    Alert.alert("Delete class", `Remove ${item.className}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => remove.mutate(item.id),
      },
    ]);
  }

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "Failed to load classes"}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["left", "right"]}>
      <View style={styles.toolbar}>
        <Button
          title="Add class"
          size="sm"
          onPress={() => router.push(href("/(tabs)/classes/add"))}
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
          <EmptyState title="No classes" message="Add a class and assign a teacher." />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => router.push(href(`/(tabs)/classes/${item.id}/edit`))}
            onLongPress={() => confirmDelete(item)}
          >
            <View style={styles.rowMain}>
              <Text style={styles.name}>{item.className}</Text>
              <Text style={styles.meta}>Teacher: {item.teacherName}</Text>
              <Text style={styles.meta}>
                Fee: {formatCurrency(item.monthlyFee)}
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
