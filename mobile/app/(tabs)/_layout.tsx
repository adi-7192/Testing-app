import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#6366f1",
        headerStyle: { backgroundColor: "#6366f1" },
        headerTintColor: "#fff",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: "Tasks", tabBarLabel: "Tasks", tabBarIcon: () => null }}
      />
      <Tabs.Screen
        name="completed"
        options={{ title: "Completed", tabBarLabel: "Done", tabBarIcon: () => null }}
      />
    </Tabs>
  );
}
