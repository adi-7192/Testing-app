import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/api/client";
import { TaskCreate, TaskUpdate } from "@/types";

export const TASKS_KEY = ["tasks"] as const;
export const TAGS_KEY = ["tags"] as const;

export function useTasks(filters?: { completed?: boolean; priority?: string; tag_id?: number }) {
  return useQuery({ queryKey: [...TASKS_KEY, filters], queryFn: () => api.getTasks(filters) });
}

export function useTask(id: number) {
  return useQuery({ queryKey: [...TASKS_KEY, id], queryFn: () => api.getTask(id) });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: TaskCreate) => api.createTask(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: TaskUpdate }) => api.updateTask(id, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.deleteTask(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useCreateSubtask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, title }: { taskId: number; title: string }) =>
      api.createSubtask(taskId, { title }),
    onSuccess: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useToggleSubtask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      subtaskId,
      is_completed,
    }: {
      taskId: number;
      subtaskId: number;
      is_completed: boolean;
    }) => api.updateSubtask(taskId, subtaskId, { is_completed }),
    onSuccess: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useDeleteSubtask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, subtaskId }: { taskId: number; subtaskId: number }) =>
      api.deleteSubtask(taskId, subtaskId),
    onSuccess: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useTags() {
  return useQuery({ queryKey: TAGS_KEY, queryFn: api.getTags });
}

export function useCreateTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: { name: string; color: string }) => api.createTag(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: TAGS_KEY }),
  });
}

export function useDeleteTag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.deleteTag(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: TAGS_KEY });
      qc.invalidateQueries({ queryKey: TASKS_KEY });
    },
  });
}
