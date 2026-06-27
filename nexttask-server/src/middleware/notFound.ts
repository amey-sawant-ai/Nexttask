import { Request, Response, NextFunction } from "express";
import { HttpStatus } from "../constants";

/**
 * Catch-all for routes that don't match any defined endpoint.
 */
export const notFound = (req: Request, _res: Response, next: NextFunction): void => {
  const error = new Error(`Not Found - ${req.method} ${req.originalUrl}`);
  (error as any).statusCode = HttpStatus.NOT_FOUND;
  next(error);
};
