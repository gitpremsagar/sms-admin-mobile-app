import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { colors, radii, spacing, typography } from "@/constants/theme";
import { ApiError } from "@/lib/api";
import {
  deleteClass,
  fetchClass,
  updateClass,
} from "@/lib/classes-api";
import { queryKeys } from "@/lib/query-client";
import { fetchTeachers } from "@/lib/teachers-api";

export default function EditClassScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const classQuery = useQuery({
    queryKey: queryKeys.classDetail(id),
    queryFn: () => fetchClass(id),
    enabled: Boolean(id),
  });
  const teachersQuery = useQuery({
    queryKey: queryKeys.teachers,
    queryFn: fetchTeachers,
  });

  const [className, setClassName] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("0");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!classQuery.data) {
      return;
    }
    setClassName(classQuery.data.className);
    setTeacherId(classQuery.data.teacherId);
    setMonthlyFee(String(classQuery.data.monthlyFee ?? 0));
  }, [classQuery.data]);

  const save = useMutation({
    mutationFn: () =>
      updateClass(id, {
        className: className.trim(),
        teacherId,
        monthlyFee: Number(monthlyFee) || 0,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.classes });
      await queryClient.invalidateQueries({ queryKey: queryKeys.classDetail(id) });
      router.back();
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : "Failed to update");
    },
  });

  const remove = useMutation({
    mutationFn: () => deleteClass(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.classes });
      router.back();
    },
  });

  if (classQuery.isLoading || teachersQuery.isLoading) {
    return <LoadingState />;
  }

  if (classQuery.isError || !classQuery.data || !teachersQuery.data) {
    return (
      <ErrorState
        message="Could not load class"
        onRetry={() => {
          void classQuery.refetch();
          void teachersQuery.refetch();
        }}
      />
    );
  }

  return (
    <Screen>
      <View style={styles.form}>
        <Input label="Class name" value={className} onChangeText={setClassName} />
        <Text style={styles.label}>Assign teacher</Text>
        <View style={styles.picker}>
          {teachersQuery.data.map((teacher) => (
            <Pressable
              key={teacher.id}
              style={[
                styles.option,
                teacherId === teacher.id && styles.optionActive,
              ]}
              onPress={() => setTeacherId(teacher.id)}
            >
              <Text
                style={[
                  styles.optionText,
                  teacherId === teacher.id && styles.optionTextActive,
                ]}
              >
                {teacher.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <Input
          label="Monthly fee"
          value={monthlyFee}
          onChangeText={setMonthlyFee}
          keyboardType="numeric"
        />
        {formError ? <Text style={styles.error}>{formError}</Text> : null}
        <Button
          title={save.isPending ? "Saving..." : "Save changes"}
          onPress={() => {
            setFormError(null);
            save.mutate();
          }}
          disabled={save.isPending}
        />
        <Button
          title="Delete class"
          variant="danger"
          onPress={() =>
            Alert.alert("Delete class", `Remove ${classQuery.data.className}?`, [
              { text: "Cancel", style: "cancel" },
              {
                text: "Delete",
                style: "destructive",
                onPress: () => remove.mutate(),
              },
            ])
          }
          disabled={remove.isPending}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  label: { ...typography.caption, color: colors.textMuted, fontWeight: "500" },
  picker: { gap: spacing.sm },
  option: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    padding: spacing.md,
    backgroundColor: colors.surface,
  },
  optionActive: {
    borderColor: colors.schoolNavy,
    backgroundColor: `${colors.schoolNavy}12`,
  },
  optionText: { ...typography.label, color: colors.text },
  optionTextActive: { color: colors.schoolNavy },
  error: { ...typography.body, color: colors.danger },
});
