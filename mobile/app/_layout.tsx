import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="task/[id]" options={{ title: "Task Details", headerBackTitle: "Back" }} />
        <Stack.Screen name="task/new" options={{ title: "New Task", presentation: "modal" }} />
        <Stack.Screen name="tags" options={{ title: "Manage Tags", presentation: "modal" }} />
      </Stack>
    </QueryClientProvider>
  );
}
