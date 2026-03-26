export type Priority = "low" | "medium" | "high";

export interface Tag {
  id: number;
  name: string;
  color: string;
}

export interface Subtask {
  id: number;
  task_id: number;
  title: string;
  is_completed: boolean;
}

export interface Task {
  id: number;
  title: string;
  description: string | null;
  due_date: string | null;
  priority: Priority;
  is_completed: boolean;
  created_at: string;
  updated_at: string;
  subtasks: Subtask[];
  tags: Tag[];
}

export interface TaskCreate {
  title: string;
  description?: string;
  due_date?: string;
  priority?: Priority;
  tag_ids?: number[];
  subtasks?: { title: string }[];
}

export interface TaskUpdate {
  title?: string;
  description?: string;
  due_date?: string | null;
  priority?: Priority;
  is_completed?: boolean;
  tag_ids?: number[];
}
