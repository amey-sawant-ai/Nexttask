import { Response } from "express";

/**
 * Send a standardised success response.
 */
export const sendSuccess = (
  res: Response,
  statusCode: number,
  message: string,
  data: unknown = null
): void => {
  res.status(statusCode as any).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send a standardised error response.
 */
export const sendError = (
  res: Response,
  statusCode: number,
  message: string,
  error: unknown = null
): void => {
  res.status(statusCode as any).json({
    success: false,
    message,
    error,
  });
};
