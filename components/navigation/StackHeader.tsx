import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing, typography } from "@/constants/theme";
import { schoolContent } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";

export function StackHeader({
  title,
  subtitle = "Admin",
}: {
  title: string;
  subtitle?: string;
}) {
  const router = useRouter();
  const { logout } = useAuth();

  return (
    <SafeAreaView edges={["top"]} style={styles.headerSafe}>
      <View style={styles.header}>
        {router.canGoBack() ? (
          <Pressable onPress={() => router.back()} hitSlop={8}>
            <Text style={styles.back}>Back</Text>
          </Pressable>
        ) : (
          <View style={styles.brand}>
            <Text style={styles.school}>{schoolContent.name}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        )}
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Pressable
          onPress={() => {
            void logout();
          }}
          hitSlop={8}
        >
          <Text style={styles.logout}>Log out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerSafe: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  brand: {
    maxWidth: 90,
  },
  back: {
    ...typography.label,
    color: colors.schoolNavy,
  },
  school: {
    ...typography.label,
    color: colors.schoolNavy,
    fontSize: 12,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  title: {
    ...typography.label,
    color: colors.text,
    flex: 1,
    textAlign: "center",
  },
  logout: {
    ...typography.caption,
    color: colors.schoolNavy,
    fontWeight: "600",
  },
});
