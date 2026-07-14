import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Screen } from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { ApiError } from "@/lib/api";
import { queryKeys } from "@/lib/query-client";
import { createTeacher } from "@/lib/teachers-api";

export default function AddTeacherScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [phone, setPhone] = useState("");
  const [workStartTime, setWorkStartTime] = useState("09:00");
  const [workEndTime, setWorkEndTime] = useState("16:00");
  const [halfDayThresholdTime, setHalfDayThresholdTime] = useState("13:00");
  const [monthlySalary, setMonthlySalary] = useState("0");
  const [error, setError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: createTeacher,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.teachers });
      router.back();
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "Failed to create teacher");
    },
  });

  function handleSave() {
    setError(null);
    if (!name.trim() || !email.trim() || !password) {
      setError("Name, email, and password are required.");
      return;
    }
    save.mutate({
      name: name.trim(),
      email: email.trim(),
      password,
      employeeId: employeeId.trim() || undefined,
      phone: phone.trim() || undefined,
      workStartTime,
      workEndTime,
      halfDayThresholdTime,
      monthlySalary: Number(monthlySalary) || 0,
    });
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
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Input label="Employee ID" value={employeeId} onChangeText={setEmployeeId} />
        <Input
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        <Input
          label="Work start (HH:mm)"
          value={workStartTime}
          onChangeText={setWorkStartTime}
        />
        <Input
          label="Work end (HH:mm)"
          value={workEndTime}
          onChangeText={setWorkEndTime}
        />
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
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          title={save.isPending ? "Saving..." : "Create teacher"}
          onPress={handleSave}
          disabled={save.isPending}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  error: { ...typography.body, color: colors.danger },
});
