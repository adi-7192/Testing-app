import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Task } from "@/types";
import { useUpdateTask } from "@/hooks/useTasks";
import TagBadge from "./TagBadge";
import PriorityBadge from "./PriorityBadge";

export default function TaskCard({ task }: { task: Task }) {
  const router = useRouter();
  const { mutate: updateTask } = useUpdateTask();

  const completedSubtasks = task.subtasks.filter((s) => s.is_completed).length;
  const dueDate = task.due_date ? new Date(task.due_date) : null;
  const isOverdue = dueDate && !task.is_completed && dueDate < new Date();

  return (
    <Pressable
      style={[styles.card, task.is_completed && styles.cardCompleted]}
      onPress={() => router.push(`/task/${task.id}`)}
    >
      <View style={styles.row}>
        <Pressable
          style={[styles.checkbox, task.is_completed && styles.checkboxDone]}
          onPress={() => updateTask({ id: task.id, data: { is_completed: !task.is_completed } })}
        >
          {task.is_completed && <Text style={styles.checkmark}>✓</Text>}
        </Pressable>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, task.is_completed && styles.titleDone]} numberOfLines={1}>
              {task.title}
            </Text>
            <PriorityBadge priority={task.priority} />
          </View>

          {dueDate && (
            <Text style={[styles.dueDate, isOverdue && styles.overdue]}>
              {isOverdue ? "⚠ " : ""}
              {dueDate.toLocaleDateString()}
            </Text>
          )}

          {task.subtasks.length > 0 && (
            <Text style={styles.subtaskCount}>
              {completedSubtasks}/{task.subtasks.length} subtasks
            </Text>
          )}

          {task.tags.length > 0 && (
            <View style={styles.tags}>
              {task.tags.map((tag) => (
                <TagBadge key={tag.id} tag={tag} />
              ))}
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardCompleted: { opacity: 0.55 },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#6366f1",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  checkboxDone: { backgroundColor: "#6366f1" },
  checkmark: { color: "#fff", fontSize: 13, fontWeight: "bold" },
  content: { flex: 1 },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  title: { fontSize: 15, fontWeight: "600", color: "#111", flex: 1 },
  titleDone: { textDecorationLine: "line-through", color: "#9ca3af" },
  dueDate: { fontSize: 12, color: "#6b7280", marginTop: 3 },
  overdue: { color: "#dc2626" },
  subtaskCount: { fontSize: 12, color: "#6b7280", marginTop: 2 },
  tags: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
});
