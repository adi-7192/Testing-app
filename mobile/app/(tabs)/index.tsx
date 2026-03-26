import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useTasks } from "@/hooks/useTasks";
import TaskCard from "@/components/TaskCard";
import { Priority } from "@/types";

const PRIORITIES: (Priority | "all")[] = ["all", "high", "medium", "low"];

export default function TasksScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");

  const { data: tasks = [], isLoading, error } = useTasks({ completed: false });

  const filtered = tasks.filter((t) => {
    const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase());
    return matchesPriority && matchesSearch;
  });

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search tasks..."
        value={search}
        onChangeText={setSearch}
        clearButtonMode="while-editing"
      />

      <View style={styles.filters}>
        {PRIORITIES.map((p) => (
          <Pressable
            key={p}
            style={[styles.filterChip, priorityFilter === p && styles.filterChipActive]}
            onPress={() => setPriorityFilter(p)}
          >
            <Text style={[styles.filterText, priorityFilter === p && styles.filterTextActive]}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </Text>
          </Pressable>
        ))}
        <Pressable style={styles.tagsBtn} onPress={() => router.push("/tags")}>
          <Text style={styles.tagsBtnText}>Tags</Text>
        </Pressable>
      </View>

      {isLoading && <ActivityIndicator style={{ marginTop: 40 }} color="#6366f1" />}
      {error && <Text style={styles.error}>Failed to load tasks. Is the backend running?</Text>}

      <FlatList
        data={filtered}
        keyExtractor={(t) => String(t.id)}
        renderItem={({ item }) => <TaskCard task={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !isLoading ? <Text style={styles.empty}>No tasks yet. Tap + to add one.</Text> : null
        }
      />

      <Pressable style={styles.fab} onPress={() => router.push("/task/new")}>
        <Text style={styles.fabText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  search: {
    margin: 12,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  filters: { flexDirection: "row", paddingHorizontal: 12, gap: 6, marginBottom: 4, flexWrap: "wrap" },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: "#e5e7eb",
  },
  filterChipActive: { backgroundColor: "#6366f1" },
  filterText: { fontSize: 13, color: "#374151", fontWeight: "500" },
  filterTextActive: { color: "#fff" },
  tagsBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: "#e5e7eb",
    marginLeft: "auto",
  },
  tagsBtnText: { fontSize: 13, color: "#374151", fontWeight: "500" },
  list: { padding: 12 },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 15 },
  error: { textAlign: "center", color: "#dc2626", margin: 20 },
  fab: {
    position: "absolute",
    bottom: 28,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#6366f1",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#6366f1",
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  fabText: { color: "#fff", fontSize: 28, lineHeight: 32 },
});
