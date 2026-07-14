import { useState } from "react";
import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { colors, radii, spacing, typography } from "@/constants/theme";
import { ApiError } from "@/lib/api";
import { fetchClasses } from "@/lib/classes-api";
import { queryKeys } from "@/lib/query-client";
import { createStudent } from "@/lib/students-api";

export default function AddStudentScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const classesQuery = useQuery({
    queryKey: queryKeys.classes,
    queryFn: fetchClasses,
  });

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentRollNumber, setStudentRollNumber] = useState("");
  const [classId, setClassId] = useState("");
  const [admissionDate, setAdmissionDate] = useState("");
  const [motherName, setMotherName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [studentAadharNumber, setStudentAadharNumber] = useState("");
  const [fatherAadharNumber, setFatherAadharNumber] = useState("");
  const [motherAadharNumber, setMotherAadharNumber] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [contactNumber1, setContactNumber1] = useState("");
  const [contactNumber2, setContactNumber2] = useState("");
  const [isStudying, setIsStudying] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: createStudent,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.students });
      router.back();
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "Failed to create student");
    },
  });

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
        <Input
          label="Roll number"
          value={studentRollNumber}
          onChangeText={setStudentRollNumber}
        />
        <Text style={styles.label}>Class</Text>
        <View style={styles.picker}>
          {classesQuery.data.map((c) => (
            <Pressable
              key={c.id}
              style={[styles.option, classId === c.id && styles.optionActive]}
              onPress={() => setClassId(c.id)}
            >
              <Text
                style={[
                  styles.optionText,
                  classId === c.id && styles.optionTextActive,
                ]}
              >
                {c.className}
              </Text>
            </Pressable>
          ))}
        </View>
        <Input
          label="Admission date (YYYY-MM-DD)"
          value={admissionDate}
          onChangeText={setAdmissionDate}
        />
        <Input label="Mother name" value={motherName} onChangeText={setMotherName} />
        <Input label="Father name" value={fatherName} onChangeText={setFatherName} />
        <Input
          label="Student Aadhar"
          value={studentAadharNumber}
          onChangeText={setStudentAadharNumber}
          keyboardType="number-pad"
        />
        <Input
          label="Father Aadhar"
          value={fatherAadharNumber}
          onChangeText={setFatherAadharNumber}
          keyboardType="number-pad"
        />
        <Input
          label="Mother Aadhar"
          value={motherAadharNumber}
          onChangeText={setMotherAadharNumber}
          keyboardType="number-pad"
        />
        <Input
          label="Date of birth (YYYY-MM-DD)"
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
        />
        <Input
          label="WhatsApp"
          value={whatsappNumber}
          onChangeText={setWhatsappNumber}
          keyboardType="phone-pad"
        />
        <Input
          label="Contact 1"
          value={contactNumber1}
          onChangeText={setContactNumber1}
          keyboardType="phone-pad"
        />
        <Input
          label="Contact 2"
          value={contactNumber2}
          onChangeText={setContactNumber2}
          keyboardType="phone-pad"
        />
        <View style={styles.switchRow}>
          <Text style={styles.label}>Currently studying</Text>
          <Switch value={isStudying} onValueChange={setIsStudying} />
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          title={save.isPending ? "Saving..." : "Create student"}
          onPress={() => {
            setError(null);
            if (!name.trim() || !email.trim() || !password || !studentRollNumber.trim() || !classId) {
              setError("Name, email, password, roll, and class are required.");
              return;
            }
            save.mutate({
              name: name.trim(),
              email: email.trim(),
              password,
              studentRollNumber: studentRollNumber.trim(),
              classId,
              admissionDate: admissionDate.trim() || null,
              motherName: motherName.trim() || null,
              fatherName: fatherName.trim() || null,
              studentAadharNumber: studentAadharNumber.trim() || null,
              fatherAadharNumber: fatherAadharNumber.trim() || null,
              motherAadharNumber: motherAadharNumber.trim() || null,
              dateOfBirth: dateOfBirth.trim() || null,
              whatsappNumber: whatsappNumber.trim() || null,
              contactNumber1: contactNumber1.trim() || null,
              contactNumber2: contactNumber2.trim() || null,
              isStudying,
            });
          }}
          disabled={save.isPending || classesQuery.data.length === 0}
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
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  error: { ...typography.body, color: colors.danger },
});
