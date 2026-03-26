import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Tag } from "@/types";

export default function TagBadge({ tag }: { tag: Tag }) {
  return (
    <View style={[styles.badge, { backgroundColor: tag.color + "33" }]}>
      <Text style={[styles.text, { color: tag.color }]}>{tag.name}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginRight: 4,
    marginTop: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: "600",
  },
});
