import { Stack } from "expo-router";
import { StackHeader } from "@/components/navigation/StackHeader";

export default function StudentsLayout() {
  return (
    <Stack
      screenOptions={{
        header: ({ options }) => (
          <StackHeader title={options.title ?? "Students"} subtitle="Students" />
        ),
      }}
    >
      <Stack.Screen name="index" options={{ title: "Students" }} />
      <Stack.Screen name="add" options={{ title: "Add Student" }} />
      <Stack.Screen name="[id]/edit" options={{ title: "Edit Student" }} />
      <Stack.Screen name="import" options={{ title: "Import CSV" }} />
      <Stack.Screen name="attendance/take" options={{ title: "Take Attendance" }} />
      <Stack.Screen
        name="attendance/register"
        options={{ title: "Attendance Register" }}
      />
    </Stack>
  );
}
