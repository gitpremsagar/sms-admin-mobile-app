import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  Screen,
} from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import {
  createNotification,
  fetchNotifications,
} from "@/lib/notifications-api";
import { queryKeys } from "@/lib/query-client";
import { useRefreshOnFocus } from "@/hooks/use-refresh-on-focus";

export default function NotificationsScreen() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch, isRefetching } = useQuery({
    queryKey: queryKeys.notifications,
    queryFn: fetchNotifications,
    staleTime: 30_000,
  });

  useRefreshOnFocus(queryKeys.notifications);

  const send = useMutation({
    mutationFn: createNotification,
    onSuccess: async () => {
      setTitle("");
      setBody("");
      setSuccess("Notification sent to all teachers.");
      await queryClient.invalidateQueries({ queryKey: queryKeys.notifications });
    },
    onError: (err) => {
      setFormError(err instanceof ApiError ? err.message : "Failed to send");
    },
  });

  if (isLoading) {
    return <LoadingState message="Loading notifications..." />;
  }

  if (isError) {
    return (
      <Screen>
        <ErrorState
          message={error instanceof Error ? error.message : "Failed to load"}
          onRetry={() => void refetch()}
        />
      </Screen>
    );
  }

  const notifications = data ?? [];

  return (
    <Screen
      refreshing={isRefetching}
      onRefresh={() => void refetch()}
      padded={false}
      contentContainerStyle={styles.screen}
    >
      <View style={styles.compose}>
        <Card
          title="Broadcast"
          description="Send a notification to every teacher"
        >
          <Input label="Title" value={title} onChangeText={setTitle} />
          <Input
            label="Message"
            value={body}
            onChangeText={setBody}
            multiline
            numberOfLines={4}
            style={styles.bodyInput}
          />
          {formError ? <Text style={styles.error}>{formError}</Text> : null}
          {success ? <Text style={styles.success}>{success}</Text> : null}
          <Button
            title={send.isPending ? "Sending..." : "Send to all teachers"}
            onPress={() => {
              setFormError(null);
              setSuccess(null);
              if (!title.trim() || !body.trim()) {
                setFormError("Title and message are required.");
                return;
              }
              send.mutate({ title: title.trim(), body: body.trim() });
            }}
            disabled={send.isPending}
          />
        </Card>
      </View>

      <View style={styles.list}>
        {notifications.length === 0 ? (
          <EmptyState title="No notifications yet" />
        ) : (
          <FlashList
            data={notifications}
            keyExtractor={(item) => item.id}
            ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardMeta}>
                  {formatDateTime(item.createdAt)} · {item.authorName}
                </Text>
                <Text style={styles.cardBody}>{item.body}</Text>
              </View>
            )}
          />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, paddingBottom: spacing.xxl },
  compose: { padding: spacing.lg },
  bodyInput: { minHeight: 96, textAlignVertical: "top" },
  error: { ...typography.body, color: colors.danger },
  success: { ...typography.body, color: colors.success },
  list: {
    flex: 1,
    minHeight: 280,
    paddingHorizontal: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTitle: { ...typography.label, fontSize: 16, color: colors.text },
  cardMeta: { ...typography.caption, color: colors.textMuted },
  cardBody: { ...typography.body, color: colors.textMuted },
});
