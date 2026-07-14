import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { getInitials, schoolContent } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import { fetchTeachers } from "@/lib/teachers-api";
import { fetchClasses } from "@/lib/classes-api";
import { fetchStudents } from "@/lib/students-api";
import { href } from "@/lib/navigation";
import { queryKeys } from "@/lib/query-client";

export default function DashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { data: teachers = [] } = useQuery({
    queryKey: queryKeys.teachers,
    queryFn: fetchTeachers,
    staleTime: 120_000,
  });
  const { data: classes = [] } = useQuery({
    queryKey: queryKeys.classes,
    queryFn: fetchClasses,
    staleTime: 120_000,
  });
  const { data: students = [] } = useQuery({
    queryKey: queryKeys.students,
    queryFn: fetchStudents,
    staleTime: 120_000,
  });

  const actions = [
    {
      title: "Teachers",
      meta: `${teachers.length} teacher${teachers.length === 1 ? "" : "s"}`,
      href: "/(tabs)/teachers",
    },
    {
      title: "Classes",
      meta: `${classes.length} class${classes.length === 1 ? "" : "es"}`,
      href: "/(tabs)/classes",
    },
    {
      title: "Students",
      meta: `${students.length} student${students.length === 1 ? "" : "s"}`,
      href: "/(tabs)/students",
    },
    {
      title: "Take Attendance",
      meta: "Mark daily student attendance",
      href: "/(tabs)/students/attendance/take",
    },
    {
      title: "Fees",
      meta: "Fee register & collection report",
      href: "/(tabs)/fees",
    },
    {
      title: "Notifications",
      meta: "Broadcast to all teachers",
      href: "/(tabs)/notifications",
    },
  ];

  return (
    <Screen>
      <Card>
        <View style={styles.welcomeRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user ? getInitials(user.name) : "?"}
            </Text>
          </View>
          <View style={styles.welcomeText}>
            <Text style={styles.welcome}>Welcome back</Text>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
          </View>
        </View>
        <Text style={styles.motto}>{schoolContent.motto}</Text>
      </Card>

      <Text style={styles.sectionTitle}>Quick actions</Text>
      <View style={styles.actions}>
        {actions.map((action) => (
          <Pressable
            key={action.title}
            style={styles.actionCard}
            onPress={() => router.push(href(action.href))}
          >
            <Text style={styles.actionTitle}>{action.title}</Text>
            <Text style={styles.actionMeta}>{action.meta}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  welcomeRow: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: `${colors.schoolNavy}1A`,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.schoolNavy,
  },
  welcomeText: {
    flex: 1,
    gap: 2,
  },
  welcome: {
    ...typography.caption,
    color: colors.textMuted,
  },
  name: {
    ...typography.heading,
    color: colors.text,
  },
  email: {
    ...typography.caption,
    color: colors.textMuted,
  },
  motto: {
    ...typography.body,
    color: colors.textMuted,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  actions: {
    gap: spacing.md,
  },
  actionCard: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  actionTitle: {
    ...typography.label,
    fontSize: 16,
    color: colors.schoolNavy,
  },
  actionMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
