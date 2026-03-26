import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useTags, useCreateTag, useDeleteTag } from "@/hooks/useTasks";

const PRESET_COLORS = [
  "#6366f1", "#ec4899", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ef4444", "#14b8a6",
];

export default function TagsScreen() {
  const { data: tags = [] } = useTags();
  const { mutate: createTag } = useCreateTag();
  const { mutate: deleteTag } = useDeleteTag();

  const [name, setName] = useState("");
  const [color, setColor] = useState(PRESET_COLORS[0]);

  const handleCreate = () => {
    if (!name.trim()) return;
    createTag({ name: name.trim(), color }, { onSuccess: () => setName("") });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>New Tag</Text>
      <View style={styles.createRow}>
        <TextInput
          style={styles.input}
          placeholder="Tag name"
          value={name}
          onChangeText={setName}
          onSubmitEditing={handleCreate}
          returnKeyType="done"
        />
        <Pressable style={[styles.addBtn, { backgroundColor: color }]} onPress={handleCreate}>
          <Text style={styles.addBtnText}>+</Text>
        </Pressable>
      </View>

      <View style={styles.colorRow}>
        {PRESET_COLORS.map((c) => (
          <Pressable
            key={c}
            style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorDotSelected]}
            onPress={() => setColor(c)}
          />
        ))}
      </View>

      <Text style={styles.label}>Existing Tags</Text>
      <FlatList
        data={tags}
        keyExtractor={(t) => String(t.id)}
        renderItem={({ item }) => (
          <View style={styles.tagRow}>
            <View style={[styles.dot, { backgroundColor: item.color }]} />
            <Text style={styles.tagName}>{item.name}</Text>
            <Pressable
              onPress={() =>
                Alert.alert("Delete Tag?", `Delete "${item.name}"?`, [
                  { text: "Cancel", style: "cancel" },
                  { text: "Delete", style: "destructive", onPress: () => deleteTag(item.id) },
                ])
              }
            >
              <Text style={styles.deleteBtn}>Delete</Text>
            </Pressable>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No tags yet.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f3f4f6", padding: 16 },
  label: { fontSize: 13, fontWeight: "700", color: "#374151", marginBottom: 8, marginTop: 8 },
  createRow: { flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  addBtn: { width: 44, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  addBtnText: { color: "#fff", fontSize: 22 },
  colorRow: { flexDirection: "row", gap: 10, marginVertical: 12 },
  colorDot: { width: 28, height: 28, borderRadius: 14 },
  colorDotSelected: { borderWidth: 3, borderColor: "#111" },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 12,
    marginBottom: 6,
    gap: 10,
  },
  dot: { width: 12, height: 12, borderRadius: 6 },
  tagName: { flex: 1, fontSize: 15, color: "#111" },
  deleteBtn: { color: "#dc2626", fontWeight: "600", fontSize: 13 },
  empty: { color: "#9ca3af", textAlign: "center", marginTop: 20 },
});
