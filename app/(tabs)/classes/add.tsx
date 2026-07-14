import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { colors, radii, spacing, typography } from "@/constants/theme";
import { ApiError } from "@/lib/api";
import { createClass } from "@/lib/classes-api";
import { queryKeys } from "@/lib/query-client";
import { fetchTeachers } from "@/lib/teachers-api";

export default function AddClassScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [className, setClassName] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [monthlyFee, setMonthlyFee] = useState("0");
  const [error, setError] = useState<string | null>(null);

  const teachersQuery = useQuery({
    queryKey: queryKeys.teachers,
    queryFn: fetchTeachers,
  });

  const save = useMutation({
    mutationFn: createClass,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.classes });
      router.back();
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "Failed to create class");
    },
  });

  if (teachersQuery.isLoading) {
    return <LoadingState />;
  }

  if (teachersQuery.isError || !teachersQuery.data) {
    return (
      <ErrorState
        message="Could not load teachers for assignment"
        onRetry={() => void teachersQuery.refetch()}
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
        {teachersQuery.data.length === 0 ? (
          <Text style={styles.hint}>Create a teacher before adding a class.</Text>
        ) : null}
        <Input
          label="Monthly fee"
          value={monthlyFee}
          onChangeText={setMonthlyFee}
          keyboardType="numeric"
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          title={save.isPending ? "Saving..." : "Create class"}
          onPress={() => {
            setError(null);
            if (!className.trim() || !teacherId) {
              setError("Class name and teacher are required.");
              return;
            }
            save.mutate({
              className: className.trim(),
              teacherId,
              monthlyFee: Number(monthlyFee) || 0,
            });
          }}
          disabled={save.isPending || teachersQuery.data.length === 0}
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
  hint: { ...typography.caption, color: colors.warning },
  error: { ...typography.body, color: colors.danger },
});
