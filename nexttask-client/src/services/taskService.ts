import { apiClient } from '../api/client';
import type {
  CreateTaskInput,
  UpdateTaskInput,
  TaskResponse,
  SingleTaskResponse,
  TaskStatsResponse,
} from '../types/task';

export const taskService = {
  getTasks: async (params?: {
    search?: string;
    status?: string;
    priority?: string;
    sort?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get<TaskResponse>('/tasks', { params });
    return response.data;
  },

  getTaskById: async (id: string) => {
    const response = await apiClient.get<SingleTaskResponse>(`/tasks/${id}`);
    return response.data;
  },

  createTask: async (data: CreateTaskInput) => {
    const response = await apiClient.post<SingleTaskResponse>('/tasks', data);
    return response.data;
  },

  updateTask: async (id: string, data: UpdateTaskInput) => {
    const response = await apiClient.put<SingleTaskResponse>(`/tasks/${id}`, data);
    return response.data;
  },

  deleteTask: async (id: string) => {
    const response = await apiClient.delete<{ success: boolean; message: string; data: any }>(`/tasks/${id}`);
    return response.data;
  },

  getStats: async () => {
    const response = await apiClient.get<TaskStatsResponse>('/tasks/stats');
    return response.data;
  },
};
