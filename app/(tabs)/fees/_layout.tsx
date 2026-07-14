import { Stack } from "expo-router";
import { StackHeader } from "@/components/navigation/StackHeader";

export default function FeesLayout() {
  return (
    <Stack
      screenOptions={{
        header: ({ options }) => (
          <StackHeader title={options.title ?? "Fees"} subtitle="Fees" />
        ),
      }}
    >
      <Stack.Screen name="index" options={{ title: "Fee Register" }} />
      <Stack.Screen name="report" options={{ title: "Fee Report" }} />
    </Stack>
  );
}
