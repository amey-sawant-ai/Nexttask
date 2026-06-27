import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { taskService } from '../services/taskService';
import type { Task, TaskStats, PaginationMeta, CreateTaskInput, UpdateTaskInput } from '../types/task';
import { toast } from 'sonner';
import { useAuth } from './AuthContext';

interface TaskContextType {
  tasks: Task[];
  loading: boolean;
  stats: TaskStats | null;
  statsLoading: boolean;
  search: string;
  statusFilter: string;
  priorityFilter: string;
  sortBy: string;
  page: number;
  limit: number;
  pagination: PaginationMeta | null;
  error: string | null;
  
  setSearch: (search: string) => void;
  setStatusFilter: (status: string) => void;
  setPriorityFilter: (priority: string) => void;
  setSortBy: (sort: string) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
  
  fetchTasks: () => Promise<void>;
  fetchStats: () => Promise<void>;
  createTask: (data: CreateTaskInput) => Promise<boolean>;
  updateTask: (id: string, data: UpdateTaskInput) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  
  // Filters & Pagination State
  const [search, setSearchState] = useState('');
  const [statusFilter, setStatusFilterState] = useState('All');
  const [priorityFilter, setPriorityFilterState] = useState('All');
  const [sortBy, setSortByState] = useState('newest');
  const [page, setPageState] = useState(1);
  const [limit] = useState(6); // 6 tasks per page fits nicely on dashboard layouts
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Custom setters that reset page to 1
  const setSearch = useCallback((val: string) => {
    setSearchState(val);
    setPageState(1);
  }, []);

  const setStatusFilter = useCallback((val: string) => {
    setStatusFilterState(val);
    setPageState(1);
  }, []);

  const setPriorityFilter = useCallback((val: string) => {
    setPriorityFilterState(val);
    setPageState(1);
  }, []);

  const setSortBy = useCallback((val: string) => {
    setSortByState(val);
    setPageState(1);
  }, []);

  const setPage = useCallback((val: number) => {
    setPageState(val);
  }, []);

  const resetFilters = useCallback(() => {
    setSearchState('');
    setStatusFilterState('All');
    setPriorityFilterState('All');
    setSortByState('newest');
    setPageState(1);
    toast.success('Filters reset successfully');
  }, []);

  // Fetch Stats
  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await taskService.getStats();
      if (res.success) {
        setStats(res.data);
      }
    } catch (err: any) {
      console.error('Error fetching stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch Tasks
  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams: any = {
        page,
        limit,
        sort: sortBy,
      };

      if (search.trim()) queryParams.search = search;
      if (statusFilter !== 'All') queryParams.status = statusFilter;
      if (priorityFilter !== 'All') queryParams.priority = priorityFilter;

      const res = await taskService.getTasks(queryParams);
      if (res.success) {
        setTasks(res.data.data);
        setPagination(res.data.pagination);
      }
    } catch (err: any) {
      const errMsg = err.message || 'Failed to fetch tasks';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  }, [page, limit, sortBy, search, statusFilter, priorityFilter]);

  // Fetch tasks and stats together on filter changes
  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [fetchTasks, user]);

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [fetchStats, user]);

  // Create Task
  const createTask = async (data: CreateTaskInput): Promise<boolean> => {
    try {
      const res = await taskService.createTask(data);
      if (res.success) {
        toast.success('Task created successfully');
        // Refresh tasks and stats
        fetchTasks();
        fetchStats();
        return true;
      }
      return false;
    } catch (err: any) {
      const errMsg = err.message || 'Failed to create task';
      toast.error(errMsg);
      return false;
    }
  };

  // Update Task
  const updateTask = async (id: string, data: UpdateTaskInput): Promise<boolean> => {
    try {
      const res = await taskService.updateTask(id, data);
      if (res.success) {
        toast.success('Task updated successfully');
        // Refresh tasks and stats
        fetchTasks();
        fetchStats();
        return true;
      }
      return false;
    } catch (err: any) {
      const errMsg = err.message || 'Failed to update task';
      toast.error(errMsg);
      return false;
    }
  };

  // Delete Task
  const deleteTask = async (id: string): Promise<boolean> => {
    // Save previous state for rollback if needed
    const prevTasks = [...tasks];
    const prevStats = stats ? { ...stats } : null;
    
    // Optimistic Delete: remove immediately from local state
    setTasks((prev) => prev.filter((t) => t._id !== id));
    
    // Optimistically update statistics
    if (stats) {
      const deletedTask = prevTasks.find((t) => t._id === id);
      if (deletedTask) {
        const isCompleted = deletedTask.status === 'Completed';
        const newTotal = stats.totalTasks - 1;
        const newCompleted = isCompleted ? stats.completedTasks - 1 : stats.completedTasks;
        
        setStats({
          ...stats,
          totalTasks: newTotal,
          pendingTasks: deletedTask.status === 'Pending' ? stats.pendingTasks - 1 : stats.pendingTasks,
          inProgressTasks: deletedTask.status === 'In Progress' ? stats.inProgressTasks - 1 : stats.inProgressTasks,
          completedTasks: newCompleted,
          highPriorityTasks: deletedTask.priority === 'High' ? stats.highPriorityTasks - 1 : stats.highPriorityTasks,
          mediumPriorityTasks: deletedTask.priority === 'Medium' ? stats.mediumPriorityTasks - 1 : stats.mediumPriorityTasks,
          lowPriorityTasks: deletedTask.priority === 'Low' ? stats.lowPriorityTasks - 1 : stats.lowPriorityTasks,
          completionPercentage: newTotal > 0 ? Math.round((newCompleted / newTotal) * 100) : 0,
        });
      }
    }

    try {
      const res = await taskService.deleteTask(id);
      if (res.success) {
        toast.success('Task deleted successfully');
        // Retrieve fresh stats to sync perfectly
        fetchStats();
        return true;
      } else {
        // Rollback state if backend didn't succeed
        setTasks(prevTasks);
        setStats(prevStats);
        toast.error('Failed to delete task');
        return false;
      }
    } catch (err: any) {
      // Rollback state on network/API failure
      setTasks(prevTasks);
      setStats(prevStats);
      const errMsg = err.message || 'Failed to delete task';
      toast.error(errMsg);
      return false;
    }
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        loading,
        stats,
        statsLoading,
        search,
        statusFilter,
        priorityFilter,
        sortBy,
        page,
        limit,
        pagination,
        error,
        
        setSearch,
        setStatusFilter,
        setPriorityFilter,
        setSortBy,
        setPage,
        resetFilters,
        
        fetchTasks,
        fetchStats,
        createTask,
        updateTask,
        deleteTask,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
