import React from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { useTasks } from "@/hooks/useTasks";
import TaskCard from "@/components/TaskCard";

export default function CompletedScreen() {
  const { data: tasks = [], isLoading } = useTasks({ completed: true });

  return (
    <View style={styles.container}>
      {isLoading && <ActivityIndicator style={{ marginTop: 40 }} color="#6366f1" />}
      <FlatList
        data={tasks}
        keyExtractor={(t) => String(t.id)}
        renderItem={({ item }) => <TaskCard task={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !isLoading ? <Text style={styles.empty}>No completed tasks yet.</Text> : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6" },
  list: { padding: 12 },
  empty: { textAlign: "center", color: "#9ca3af", marginTop: 60, fontSize: 15 },
});
