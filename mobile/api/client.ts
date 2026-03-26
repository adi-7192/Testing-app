import axios from "axios";

// Change this to your machine's local IP when testing on a physical device
// e.g., "http://192.168.1.100:8000"
const BASE_URL = "http://localhost:8000";

export const api = axios.create({ baseURL: BASE_URL });

// Tasks
export const getTasks = (params?: { completed?: boolean; priority?: string; tag_id?: number }) =>
  api.get("/tasks/", { params }).then((r) => r.data);

export const getTask = (id: number) =>
  api.get(`/tasks/${id}`).then((r) => r.data);

export const createTask = (data: object) =>
  api.post("/tasks/", data).then((r) => r.data);

export const updateTask = (id: number, data: object) =>
  api.patch(`/tasks/${id}`, data).then((r) => r.data);

export const deleteTask = (id: number) =>
  api.delete(`/tasks/${id}`);

// Subtasks
export const createSubtask = (taskId: number, data: { title: string }) =>
  api.post(`/tasks/${taskId}/subtasks/`, data).then((r) => r.data);

export const updateSubtask = (taskId: number, subtaskId: number, data: object) =>
  api.patch(`/tasks/${taskId}/subtasks/${subtaskId}`, data).then((r) => r.data);

export const deleteSubtask = (taskId: number, subtaskId: number) =>
  api.delete(`/tasks/${taskId}/subtasks/${subtaskId}`);

// Tags
export const getTags = () =>
  api.get("/tags/").then((r) => r.data);

export const createTag = (data: { name: string; color: string }) =>
  api.post("/tags/", data).then((r) => r.data);

export const deleteTag = (id: number) =>
  api.delete(`/tags/${id}`);
