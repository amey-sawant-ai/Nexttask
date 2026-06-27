import mongoose from "mongoose";
import Task from "../models/task.model";
import { TaskStatus, TaskPriority } from "../constants";
import {
  ICreateTaskInput,
  IUpdateTaskInput,
  ITaskQuery,
  ITask,
  IPaginatedResult,
  ITaskStats,
} from "../interfaces/task.interface";
import { buildSearchFilter } from "../utils/searchHelper";
import { buildSortOption } from "../utils/sortHelper";
import { getPagination, getPaginationMeta } from "../utils/paginationHelper";
import { AppError } from "../middleware/errorHandler";
import { HttpStatus } from "../constants";

// ── Create ───────────────────────────────────────────────────

export const createTask = async (userId: string, data: ICreateTaskInput): Promise<ITask> => {
  const task = await Task.create({ ...data, user: userId });
  return task;
};

// ── Get All (Search + Filter + Sort + Paginate) ──────────────

export const getAllTasks = async (userId: string, query: ITaskQuery): Promise<IPaginatedResult<ITask>> => {
  const { search, status, priority, sort, page, limit } = query;

  // Build filter, scoped by userId
  const filter: Record<string, unknown> = {
    user: userId,
    ...buildSearchFilter(search),
  };

  if (status && Object.values(TaskStatus).includes(status)) {
    filter.status = status;
  }

  if (priority && Object.values(TaskPriority).includes(priority)) {
    filter.priority = priority;
  }

  // Pagination
  const pag = getPagination(page, limit);

  // Sort
  const sortOption = buildSortOption(sort);

  // Execute queries in parallel
  const [tasks, totalTasks] = await Promise.all([
    Task.find(filter)
      .sort(sortOption)
      .skip(pag.skip)
      .limit(pag.limit)
      .lean(),
    Task.countDocuments(filter),
  ]);

  const pagination = getPaginationMeta(totalTasks, pag.page, pag.limit);

  return { data: tasks as ITask[], pagination };
};

// ── Get By ID ────────────────────────────────────────────────

export const getTaskById = async (userId: string, id: string): Promise<ITask> => {
  const task = await Task.findOne({ _id: id, user: userId }).lean();

  if (!task) {
    throw new AppError("Task not found", HttpStatus.NOT_FOUND);
  }

  return task as ITask;
};

// ── Update ───────────────────────────────────────────────────

export const updateTask = async (userId: string, id: string, data: IUpdateTaskInput): Promise<ITask> => {
  const task = await Task.findOneAndUpdate(
    { _id: id, user: userId },
    data,
    {
      new: true,           // return updated document
      runValidators: true, // run schema validators on update
    }
  ).lean();

  if (!task) {
    throw new AppError("Task not found", HttpStatus.NOT_FOUND);
  }

  return task as ITask;
};

// ── Delete ───────────────────────────────────────────────────

export const deleteTask = async (userId: string, id: string): Promise<ITask> => {
  const task = await Task.findOneAndDelete({ _id: id, user: userId }).lean();

  if (!task) {
    throw new AppError("Task not found", HttpStatus.NOT_FOUND);
  }

  return task as ITask;
};

// ── Statistics ───────────────────────────────────────────────

export const getTaskStats = async (userId: string): Promise<ITaskStats> => {
  const [stats] = await Task.aggregate([
    // Match only this user's tasks
    {
      $match: {
        user: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $facet: {
        total: [{ $count: "count" }],
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
      },
    },
  ]);

  const totalTasks = stats?.total[0]?.count || 0;

  // Map status counts
  const statusMap = new Map<string, number>();
  if (stats?.byStatus) {
    for (const s of stats.byStatus) {
      statusMap.set(s._id, s.count);
    }
  }

  // Map priority counts
  const priorityMap = new Map<string, number>();
  if (stats?.byPriority) {
    for (const p of stats.byPriority) {
      priorityMap.set(p._id, p.count);
    }
  }

  const completedTasks = statusMap.get(TaskStatus.COMPLETED) || 0;

  return {
    totalTasks,
    pendingTasks: statusMap.get(TaskStatus.PENDING) || 0,
    inProgressTasks: statusMap.get(TaskStatus.IN_PROGRESS) || 0,
    completedTasks,
    highPriorityTasks: priorityMap.get(TaskPriority.HIGH) || 0,
    mediumPriorityTasks: priorityMap.get(TaskPriority.MEDIUM) || 0,
    lowPriorityTasks: priorityMap.get(TaskPriority.LOW) || 0,
    completionPercentage: totalTasks > 0
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0,
  };
};
