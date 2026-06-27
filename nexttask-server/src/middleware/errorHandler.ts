import { Request, Response, NextFunction } from "express";
import { HttpStatus } from "../constants";

/**
 * Custom application error with HTTP status code.
 */
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

/**
 * Global error-handling middleware.
 * Catches all errors and returns a consistent JSON response.
 */
export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Default to 500
  let statusCode: number = HttpStatus.INTERNAL_SERVER_ERROR;
  let message = "Internal Server Error";
  let error: unknown = undefined;

  // Custom AppError
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  }

  // Error with statusCode set (e.g. from notFound middleware)
  if ("statusCode" in err && !(err instanceof AppError)) {
    const errWithCode = err as Error & { statusCode: number };
    statusCode = errWithCode.statusCode;
    message = errWithCode.message;
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = HttpStatus.BAD_REQUEST;
    message = "Validation Error";
    error = err.message;
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === "CastError") {
    statusCode = HttpStatus.BAD_REQUEST;
    message = "Invalid resource ID";
  }

  // Mongoose duplicate key error
  if ("code" in err && (err as Record<string, unknown>).code === 11000) {
    statusCode = HttpStatus.BAD_REQUEST;
    message = "Duplicate field value entered";
  }

  // Log in development
  if (process.env.NODE_ENV === "development") {
    console.error("🔥 Error:", err);
  }

  res.status(statusCode as any).json({
    success: false,
    message,
    error: process.env.NODE_ENV === "development" ? error || err.message : error || message,
  });
};
