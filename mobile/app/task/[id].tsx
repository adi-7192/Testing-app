import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  useTask,
  useUpdateTask,
  useDeleteTask,
  useCreateSubtask,
  useToggleSubtask,
  useDeleteSubtask,
} from "@/hooks/useTasks";
import PriorityBadge from "@/components/PriorityBadge";
import TagBadge from "@/components/TagBadge";

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const taskId = Number(id);
  const router = useRouter();

  const { data: task, isLoading } = useTask(taskId);
  const { mutate: updateTask } = useUpdateTask();
  const { mutate: deleteTask } = useDeleteTask();
  const { mutate: createSubtask } = useCreateSubtask();
  const { mutate: toggleSubtask } = useToggleSubtask();
  const { mutate: deleteSubtask } = useDeleteSubtask();

  const [newSubtask, setNewSubtask] = useState("");

  if (isLoading) return <ActivityIndicator style={{ flex: 1 }} color="#6366f1" />;
  if (!task) return <Text style={styles.error}>Task not found.</Text>;

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    createSubtask({ taskId, title: newSubtask.trim() }, { onSuccess: () => setNewSubtask("") });
  };

  const confirmDelete = () =>
    Alert.alert("Delete Task", "This will permanently delete the task.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteTask(taskId, { onSuccess: () => router.back() }),
      },
    ]);

  const dueDate = task.due_date ? new Date(task.due_date) : null;
  const isOverdue = dueDate && !task.is_completed && dueDate < new Date();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Pressable
          style={[styles.checkbox, task.is_completed && styles.checkboxDone]}
          onPress={() => updateTask({ id: taskId, data: { is_completed: !task.is_completed } })}
        >
          {task.is_completed && <Text style={styles.checkmark}>✓</Text>}
        </Pressable>
        <Text style={[styles.title, task.is_completed && styles.titleDone]}>{task.title}</Text>
      </View>

      <View style={styles.metaRow}>
        <PriorityBadge priority={task.priority} />
        {dueDate && (
          <Text style={[styles.dueDate, isOverdue && styles.overdue]}>
            {isOverdue ? "⚠ Overdue · " : "Due: "}
            {dueDate.toLocaleDateString()}
          </Text>
        )}
      </View>

      {task.tags.length > 0 && (
        <View style={styles.tags}>
          {task.tags.map((tag) => (
            <TagBadge key={tag.id} tag={tag} />
          ))}
        </View>
      )}

      {task.description && <Text style={styles.description}>{task.description}</Text>}

      {/* Subtasks */}
      <Text style={styles.sectionTitle}>Subtasks</Text>
      {task.subtasks.map((subtask) => (
        <View key={subtask.id} style={styles.subtaskRow}>
          <Pressable
            style={[styles.subCheckbox, subtask.is_completed && styles.subCheckboxDone]}
            onPress={() =>
              toggleSubtask({ taskId, subtaskId: subtask.id, is_completed: !subtask.is_completed })
            }
          >
            {subtask.is_completed && <Text style={styles.subCheckmark}>✓</Text>}
          </Pressable>
          <Text style={[styles.subtaskTitle, subtask.is_completed && styles.subtaskDone]}>
            {subtask.title}
          </Text>
          <Pressable
            onPress={() =>
              Alert.alert("Delete Subtask?", subtask.title, [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Delete",
                  style: "destructive",
                  onPress: () => deleteSubtask({ taskId, subtaskId: subtask.id }),
                },
              ])
            }
          >
            <Text style={styles.deleteSubtask}>✕</Text>
          </Pressable>
        </View>
      ))}

      <View style={styles.addSubtaskRow}>
        <TextInput
          style={styles.subtaskInput}
          placeholder="Add a subtask..."
          value={newSubtask}
          onChangeText={setNewSubtask}
          onSubmitEditing={handleAddSubtask}
          returnKeyType="done"
        />
        <Pressable style={styles.addBtn} onPress={handleAddSubtask}>
          <Text style={styles.addBtnText}>+</Text>
        </Pressable>
      </View>

      {/* Danger zone */}
      <Pressable style={styles.deleteBtn} onPress={confirmDelete}>
        <Text style={styles.deleteBtnText}>Delete Task</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  content: { padding: 16, paddingBottom: 48 },
  error: { textAlign: "center", color: "#dc2626", marginTop: 40 },
  headerRow: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 12 },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: "#6366f1",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  checkboxDone: { backgroundColor: "#6366f1" },
  checkmark: { color: "#fff", fontSize: 14, fontWeight: "bold" },
  title: { fontSize: 20, fontWeight: "700", color: "#111", flex: 1 },
  titleDone: { textDecorationLine: "line-through", color: "#9ca3af" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 8 },
  dueDate: { fontSize: 13, color: "#6b7280" },
  overdue: { color: "#dc2626" },
  tags: { flexDirection: "row", flexWrap: "wrap", marginBottom: 12 },
  description: {
    fontSize: 15,
    color: "#374151",
    lineHeight: 22,
    marginTop: 8,
    marginBottom: 16,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
  },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: "#374151", marginTop: 16, marginBottom: 8 },
  subtaskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  subCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#6366f1",
    alignItems: "center",
    justifyContent: "center",
  },
  subCheckboxDone: { backgroundColor: "#6366f1" },
  subCheckmark: { color: "#fff", fontSize: 11, fontWeight: "bold" },
  subtaskTitle: { flex: 1, fontSize: 14, color: "#111" },
  subtaskDone: { textDecorationLine: "line-through", color: "#9ca3af" },
  deleteSubtask: { color: "#d1d5db", fontSize: 14, paddingLeft: 4 },
  addSubtaskRow: { flexDirection: "row", gap: 8, marginTop: 4 },
  subtaskInput: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  addBtn: {
    backgroundColor: "#6366f1",
    borderRadius: 8,
    width: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: { color: "#fff", fontSize: 22, lineHeight: 26 },
  deleteBtn: {
    marginTop: 40,
    borderWidth: 1.5,
    borderColor: "#dc2626",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  deleteBtnText: { color: "#dc2626", fontWeight: "600", fontSize: 15 },
});
