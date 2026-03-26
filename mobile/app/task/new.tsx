import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useCreateTask, useTags } from "@/hooks/useTasks";
import { Priority } from "@/types";

const PRIORITIES: Priority[] = ["low", "medium", "high"];

export default function NewTaskScreen() {
  const router = useRouter();
  const { mutate: createTask, isPending } = useCreateTask();
  const { data: allTags = [] } = useTags();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [subtaskInputs, setSubtaskInputs] = useState<string[]>([""]);

  const toggleTag = (id: number) =>
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert("Title is required");
      return;
    }
    createTask(
      {
        title: title.trim(),
        description: description.trim() || undefined,
        due_date: dueDate?.toISOString(),
        priority,
        tag_ids: selectedTagIds,
        subtasks: subtaskInputs.filter((s) => s.trim()).map((s) => ({ title: s.trim() })),
      },
      { onSuccess: () => router.back() }
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Title *</Text>
      <TextInput
        style={styles.input}
        placeholder="What needs to be done?"
        value={title}
        onChangeText={setTitle}
        autoFocus
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Optional details..."
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
      />

      <Text style={styles.label}>Priority</Text>
      <View style={styles.row}>
        {PRIORITIES.map((p) => (
          <Pressable
            key={p}
            style={[styles.chip, priority === p && styles.chipActive]}
            onPress={() => setPriority(p)}
          >
            <Text style={[styles.chipText, priority === p && styles.chipTextActive]}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Due Date</Text>
      <Pressable style={styles.datePicker} onPress={() => setShowDatePicker(true)}>
        <Text style={dueDate ? styles.dateText : styles.datePlaceholder}>
          {dueDate ? dueDate.toLocaleDateString() : "No due date"}
        </Text>
        {dueDate && (
          <Pressable onPress={() => setDueDate(null)}>
            <Text style={styles.clearDate}>✕</Text>
          </Pressable>
        )}
      </Pressable>
      {showDatePicker && (
        <DateTimePicker
          value={dueDate ?? new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "default"}
          minimumDate={new Date()}
          onChange={(_, date) => {
            setShowDatePicker(Platform.OS === "ios");
            if (date) setDueDate(date);
          }}
        />
      )}

      {allTags.length > 0 && (
        <>
          <Text style={styles.label}>Tags</Text>
          <View style={styles.row}>
            {allTags.map((tag) => (
              <Pressable
                key={tag.id}
                style={[
                  styles.chip,
                  { borderColor: tag.color },
                  selectedTagIds.includes(tag.id) && { backgroundColor: tag.color },
                ]}
                onPress={() => toggleTag(tag.id)}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: tag.color },
                    selectedTagIds.includes(tag.id) && { color: "#fff" },
                  ]}
                >
                  {tag.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </>
      )}

      <Text style={styles.label}>Subtasks</Text>
      {subtaskInputs.map((val, idx) => (
        <TextInput
          key={idx}
          style={[styles.input, { marginBottom: 8 }]}
          placeholder={`Subtask ${idx + 1}`}
          value={val}
          onChangeText={(text) => {
            const next = [...subtaskInputs];
            next[idx] = text;
            setSubtaskInputs(next);
          }}
          onSubmitEditing={() => setSubtaskInputs((prev) => [...prev, ""])}
          returnKeyType="next"
        />
      ))}
      <Pressable onPress={() => setSubtaskInputs((prev) => [...prev, ""])}>
        <Text style={styles.addSubtask}>+ Add subtask</Text>
      </Pressable>

      <Pressable
        style={[styles.submitBtn, isPending && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={isPending}
      >
        <Text style={styles.submitText}>{isPending ? "Saving..." : "Create Task"}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  content: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  multiline: { minHeight: 72, textAlignVertical: "top" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
  },
  chipActive: { backgroundColor: "#6366f1", borderColor: "#6366f1" },
  chipText: { fontSize: 13, color: "#374151", fontWeight: "500" },
  chipTextActive: { color: "#fff" },
  datePicker: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateText: { fontSize: 15, color: "#111" },
  datePlaceholder: { fontSize: 15, color: "#9ca3af" },
  clearDate: { color: "#9ca3af", fontSize: 16, paddingLeft: 8 },
  addSubtask: { color: "#6366f1", fontWeight: "600", marginTop: 4, fontSize: 14 },
  submitBtn: {
    backgroundColor: "#6366f1",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 28,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
