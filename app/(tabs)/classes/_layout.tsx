import { Stack } from "expo-router";
import { StackHeader } from "@/components/navigation/StackHeader";

export default function ClassesLayout() {
  return (
    <Stack
      screenOptions={{
        header: ({ options }) => (
          <StackHeader title={options.title ?? "Classes"} subtitle="Classes" />
        ),
      }}
    >
      <Stack.Screen name="index" options={{ title: "Classes" }} />
      <Stack.Screen name="add" options={{ title: "Add Class" }} />
      <Stack.Screen name="[id]/edit" options={{ title: "Edit Class" }} />
    </Stack>
  );
}
