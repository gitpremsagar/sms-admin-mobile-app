import { useEffect, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  ErrorState,
  LoadingState,
  Screen,
} from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { ApiError } from "@/lib/api";
import { queryKeys } from "@/lib/query-client";
import {
  deleteTeacher,
  fetchTeacher,
  updateTeacher,
} from "@/lib/teachers-api";

export default function EditTeacherScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: queryKeys.teacher(id),
    queryFn: () => fetchTeacher(id),
    enabled: Boolean(id),
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [phone, setPhone] = useState("");
  const [workStartTime, setWorkStartTime] = useState("09:00");
  const [workEndTime, setWorkEndTime] = useState("16:00");
  const [halfDayThresholdTime, setHalfDayThresholdTime] = useState("13:00");
  const [monthlySalary, setMonthlySalary] = useState("0");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!data) {
      return;
    }
    setName(data.name);
    setEmail(data.email);
    setEmployeeId(data.employeeId ?? "");
    setPhone(data.phone ?? "");
    setWorkStartTime(data.workStartTime);
    setWorkEndTime(data.workEndTime);
    setHalfDayThresholdTime(data.halfDayThresholdTime);
    setMonthlySalary(String(data.monthlySalary ?? 0));
  }, [data]);

  const save = useMutation({
    mutationFn: () =>
      updateTeacher(id, {
        name: name.trim(),
        email: email.trim(),
        ...(password ? { password } : {}),
        employeeId: employeeId.trim() || null,
        phone: phone.trim() || null,
        workStartTime,
        workEndTime,
        halfDayThresholdTime,
        monthlySalary: Number(monthlySalary) || 0,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
      await queryClient.invalidateQueries({ queryKey: queryKeys.teacher(id) });
      router.back();
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : "Failed to update");
    },
  });

  const remove = useMutation({
    mutationFn: () => deleteTeacher(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
      router.back();
    },
  });

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError || !data) {
    return (
      <ErrorState
        message={error instanceof Error ? error.message : "Teacher not found"}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <Screen>
      <View style={styles.form}>
        <Input label="Name" value={name} onChangeText={setName} />
        <Input
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <Input
          label="New password (optional)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Input label="Employee ID" value={employeeId} onChangeText={setEmployeeId} />
        <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Input
          label="Work start (HH:mm)"
          value={workStartTime}
          onChangeText={setWorkStartTime}
        />
        <Input label="Work end (HH:mm)" value={workEndTime} onChangeText={setWorkEndTime} />
        <Input
          label="Half-day threshold (HH:mm)"
          value={halfDayThresholdTime}
          onChangeText={setHalfDayThresholdTime}
        />
        <Input
          label="Monthly salary"
          value={monthlySalary}
          onChangeText={setMonthlySalary}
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
          title="Delete teacher"
          variant="danger"
          onPress={() =>
            Alert.alert("Delete teacher", `Remove ${data.name}?`, [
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
  error: { ...typography.body, color: colors.danger },
});
