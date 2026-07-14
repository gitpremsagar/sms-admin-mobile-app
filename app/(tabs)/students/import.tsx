import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import { colors, spacing, typography } from "@/constants/theme";
import { ApiError } from "@/lib/api";
import { queryKeys } from "@/lib/query-client";
import { importStudents } from "@/lib/students-api";
import type { StudentImportSummary } from "@/lib/types/student";

async function readUriAsText(uri: string): Promise<string> {
  const response = await fetch(uri);
  return response.text();
}

export default function ImportStudentsScreen() {
  const queryClient = useQueryClient();
  const [fileName, setFileName] = useState<string | null>(null);
  const [csvContent, setCsvContent] = useState<string | null>(null);
  const [summary, setSummary] = useState<StudentImportSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const importMutation = useMutation({
    mutationFn: importStudents,
    onSuccess: async (result) => {
      setSummary(result);
      await queryClient.invalidateQueries({ queryKey: queryKeys.students });
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : "Import failed");
    },
  });

  async function pickCsv() {
    setError(null);
    setSummary(null);
    const result = await DocumentPicker.getDocumentAsync({
      type: ["text/csv", "text/comma-separated-values", "text/plain", "*/*"],
      copyToCacheDirectory: true,
    });
    if (result.canceled || !result.assets?.[0]) {
      return;
    }
    const asset = result.assets[0];
    try {
      const content = await readUriAsText(asset.uri);
      setFileName(asset.name);
      setCsvContent(content);
    } catch {
      setError("Could not read the selected file.");
    }
  }

  return (
    <Screen>
      <Card
        title="Import students"
        description="Select a CSV file. Roll, email, and password are generated server-side for imported rows."
      >
        <Button title="Choose CSV file" variant="outline" onPress={() => void pickCsv()} />
        {fileName ? <Text style={styles.file}>{fileName}</Text> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button
          title={importMutation.isPending ? "Importing..." : "Upload & import"}
          onPress={() => {
            if (!csvContent) {
              setError("Choose a CSV file first.");
              return;
            }
            setError(null);
            importMutation.mutate(csvContent);
          }}
          disabled={!csvContent || importMutation.isPending}
        />
      </Card>

      {summary ? (
        <Card title="Import results" style={styles.results}>
          <Text style={styles.meta}>
            Total {summary.total} · Created {summary.created} · Failed{" "}
            {summary.failed}
          </Text>
          <View style={styles.rows}>
            {summary.results.map((row) => (
              <View key={`${row.row}-${row.name}`} style={styles.resultRow}>
                <Text style={styles.rowTitle}>
                  Row {row.row}: {row.name || "(unnamed)"}
                </Text>
                <Text
                  style={[
                    styles.rowStatus,
                    row.status === "created" ? styles.ok : styles.fail,
                  ]}
                >
                  {row.status === "created"
                    ? "Created"
                    : row.error ?? "Failed"}
                </Text>
              </View>
            ))}
          </View>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  file: { ...typography.body, color: colors.text },
  error: { ...typography.body, color: colors.danger },
  results: { marginTop: spacing.lg },
  meta: { ...typography.label, color: colors.text },
  rows: { gap: spacing.sm },
  resultRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    gap: 2,
  },
  rowTitle: { ...typography.label, color: colors.text },
  rowStatus: { ...typography.caption },
  ok: { color: colors.success },
  fail: { color: colors.danger },
});
