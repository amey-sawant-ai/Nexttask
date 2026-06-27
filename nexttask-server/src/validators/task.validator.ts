import { Request, Response, NextFunction } from "express";
import { TaskStatus, TaskPriority, VALIDATION } from "../constants";
import { IValidationError } from "../interfaces/task.interface";
import { sendError } from "../utils/responseFormatter";
import { HttpStatus } from "../constants";
import { isValidDate } from "../utils/dateFormatter";

// ── Validation Helpers ───────────────────────────────────────

const isValidEnum = (value: string, enumObj: Record<string, string>): boolean => {
  return Object.values(enumObj).includes(value);
};

/**
 * Validate fields for creating a task.
 */
const validateTaskFields = (body: Record<string, unknown>, isUpdate = false): IValidationError[] => {
  const errors: IValidationError[] = [];

  // Title
  if (!isUpdate) {
    if (!body.title || typeof body.title !== "string" || !body.title.trim()) {
      errors.push({ field: "title", message: "Title is required" });
    }
  }

  if (body.title !== undefined) {
    if (typeof body.title !== "string") {
      errors.push({ field: "title", message: "Title must be a string" });
    } else {
      const trimmed = body.title.trim();
      if (trimmed.length < VALIDATION.TITLE_MIN_LENGTH) {
        errors.push({
          field: "title",
          message: `Title must be at least ${VALIDATION.TITLE_MIN_LENGTH} characters`,
        });
      }
      if (trimmed.length > VALIDATION.TITLE_MAX_LENGTH) {
        errors.push({
          field: "title",
          message: `Title must not exceed ${VALIDATION.TITLE_MAX_LENGTH} characters`,
        });
      }
    }
  }

  // Status
  if (body.status !== undefined) {
    if (typeof body.status !== "string" || !isValidEnum(body.status, TaskStatus)) {
      errors.push({
        field: "status",
        message: `Status must be one of: ${Object.values(TaskStatus).join(", ")}`,
      });
    }
  }

  // Priority
  if (body.priority !== undefined) {
    if (typeof body.priority !== "string" || !isValidEnum(body.priority, TaskPriority)) {
      errors.push({
        field: "priority",
        message: `Priority must be one of: ${Object.values(TaskPriority).join(", ")}`,
      });
    }
  }

  // Due Date
  if (body.dueDate !== undefined && body.dueDate !== null && body.dueDate !== "") {
    if (!isValidDate(String(body.dueDate))) {
      errors.push({ field: "dueDate", message: "Due date must be a valid date" });
    }
  }

  return errors;
};

// ── Middleware Wrappers ──────────────────────────────────────

/**
 * Validate request body for creating a task.
 */
export const validateCreateTask = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validateTaskFields(req.body, false);

  if (errors.length > 0) {
    sendError(res, HttpStatus.BAD_REQUEST, "Validation failed", errors);
    return;
  }

  next();
};

/**
 * Validate request body for updating a task.
 */
export const validateUpdateTask = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validateTaskFields(req.body, true);

  if (errors.length > 0) {
    sendError(res, HttpStatus.BAD_REQUEST, "Validation failed", errors);
    return;
  }

  next();
};
