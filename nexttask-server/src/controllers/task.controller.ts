import { Request, Response, NextFunction } from "express";
import * as taskService from "../services/task.service";
import { sendSuccess } from "../utils/responseFormatter";
import { HttpStatus } from "../constants";
import { ITaskQuery } from "../interfaces/task.interface";
import { AppError } from "../middleware/errorHandler";

// Helper to get authenticated user ID
const getUserId = (req: Request): string => {
  if (!req.user || !req.user._id) {
    throw new AppError("Not authorized to access this resource", HttpStatus.UNAUTHORIZED);
  }
  return req.user._id.toString();
};

// ── Create Task ──────────────────────────────────────────────

export const createTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = getUserId(req);
    const task = await taskService.createTask(userId, req.body);
    sendSuccess(res, HttpStatus.CREATED, "Task created successfully", task);
  } catch (error) {
    next(error);
  }
};

// ── Get All Tasks ────────────────────────────────────────────

export const getAllTasks = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = getUserId(req);
    const query = req.query as unknown as ITaskQuery;
    const result = await taskService.getAllTasks(userId, query);
    sendSuccess(res, HttpStatus.OK, "Tasks retrieved successfully", result);
  } catch (error) {
    next(error);
  }
};

// ── Get Task By ID ───────────────────────────────────────────

export const getTaskById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const task = await taskService.getTaskById(userId, id);
    sendSuccess(res, HttpStatus.OK, "Task retrieved successfully", task);
  } catch (error) {
    next(error);
  }
};

// ── Update Task ──────────────────────────────────────────────

export const updateTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const task = await taskService.updateTask(userId, id, req.body);
    sendSuccess(res, HttpStatus.OK, "Task updated successfully", task);
  } catch (error) {
    next(error);
  }
};

// ── Delete Task ──────────────────────────────────────────────

export const deleteTask = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = getUserId(req);
    const id = req.params.id as string;
    const task = await taskService.deleteTask(userId, id);
    sendSuccess(res, HttpStatus.OK, "Task deleted successfully", task);
  } catch (error) {
    next(error);
  }
};

// ── Get Task Statistics ──────────────────────────────────────

export const getTaskStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = getUserId(req);
    const stats = await taskService.getTaskStats(userId);
    sendSuccess(res, HttpStatus.OK, "Task statistics retrieved successfully", stats);
  } catch (error) {
    next(error);
  }
};
