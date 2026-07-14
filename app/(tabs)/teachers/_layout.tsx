import { Stack } from "expo-router";
import { StackHeader } from "@/components/navigation/StackHeader";

export default function TeachersLayout() {
  return (
    <Stack
      screenOptions={{
        header: ({ options }) => (
          <StackHeader title={options.title ?? "Teachers"} subtitle="Teachers" />
        ),
      }}
    >
      <Stack.Screen name="index" options={{ title: "Teachers" }} />
      <Stack.Screen name="add" options={{ title: "Add Teacher" }} />
      <Stack.Screen name="[id]/edit" options={{ title: "Edit Teacher" }} />
      <Stack.Screen name="attendance" options={{ title: "Attendance" }} />
      <Stack.Screen name="salary" options={{ title: "Salary" }} />
    </Stack>
  );
}
