import { Document } from "mongoose";
import { TaskStatus, TaskPriority } from "../constants";

// ── Task Document ────────────────────────────────────────────

export interface ITask extends Document {
  user: any;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ── Create / Update DTOs ─────────────────────────────────────

export interface ICreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | Date;
}

export interface IUpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | Date;
}

// ── Query Parameters ─────────────────────────────────────────

export interface ITaskQuery {
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  sort?: string;
  page?: string;
  limit?: string;
}

// ── Pagination ───────────────────────────────────────────────

export interface IPaginationMeta {
  totalTasks: number;
  currentPage: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface IPaginatedResult<T> {
  data: T[];
  pagination: IPaginationMeta;
}

// ── Validation Error ─────────────────────────────────────────

export interface IValidationError {
  field: string;
  message: string;
}

// ── Task Statistics ──────────────────────────────────────────

export interface ITaskStats {
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  highPriorityTasks: number;
  mediumPriorityTasks: number;
  lowPriorityTasks: number;
  completionPercentage: number;
}
