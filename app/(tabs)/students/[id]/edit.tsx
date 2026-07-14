import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorState, LoadingState, Screen } from "@/components/ui/Screen";
import { colors, radii, spacing, typography } from "@/constants/theme";
import { ApiError } from "@/lib/api";
import { fetchClasses } from "@/lib/classes-api";
import { queryKeys } from "@/lib/query-client";
import {
  deleteStudent,
  fetchStudent,
  updateStudent,
} from "@/lib/students-api";

export default function EditStudentScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const studentQuery = useQuery({
    queryKey: queryKeys.student(id),
    queryFn: () => fetchStudent(id),
    enabled: Boolean(id),
  });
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
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!studentQuery.data) {
      return;
    }
    const s = studentQuery.data;
    setName(s.name);
    setEmail(s.email);
    setStudentRollNumber(s.studentRollNumber);
    setClassId(s.classId);
    setAdmissionDate(s.admissionDate ?? "");
    setMotherName(s.motherName ?? "");
    setFatherName(s.fatherName ?? "");
    setStudentAadharNumber(s.studentAadharNumber ?? "");
    setFatherAadharNumber(s.fatherAadharNumber ?? "");
    setMotherAadharNumber(s.motherAadharNumber ?? "");
    setDateOfBirth(s.dateOfBirth ?? "");
    setWhatsappNumber(s.whatsappNumber ?? "");
    setContactNumber1(s.contactNumber1 ?? "");
    setContactNumber2(s.contactNumber2 ?? "");
    setIsStudying(s.isStudying);
  }, [studentQuery.data]);

  const save = useMutation({
    mutationFn: () =>
      updateStudent(id, {
        name: name.trim(),
        email: email.trim(),
        ...(password ? { password } : {}),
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
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.students });
      await queryClient.invalidateQueries({ queryKey: queryKeys.student(id) });
      router.back();
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : "Failed to update");
    },
  });

  const remove = useMutation({
    mutationFn: () => deleteStudent(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.students });
      router.back();
    },
  });

  if (studentQuery.isLoading || classesQuery.isLoading) {
    return <LoadingState />;
  }

  if (studentQuery.isError || !studentQuery.data || !classesQuery.data) {
    return (
      <ErrorState
        message="Could not load student"
        onRetry={() => {
          void studentQuery.refetch();
          void classesQuery.refetch();
        }}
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
        />
        <Input
          label="Father Aadhar"
          value={fatherAadharNumber}
          onChangeText={setFatherAadharNumber}
        />
        <Input
          label="Mother Aadhar"
          value={motherAadharNumber}
          onChangeText={setMotherAadharNumber}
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
          title="Delete student"
          variant="danger"
          onPress={() =>
            Alert.alert("Delete student", `Remove ${studentQuery.data.name}?`, [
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
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  error: { ...typography.body, color: colors.danger },
});
