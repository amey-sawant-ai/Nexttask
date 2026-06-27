import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { sendError } from "../utils/responseFormatter";
import { HttpStatus } from "../constants";

/**
 * Validates that the :id route parameter is a valid MongoDB ObjectId.
 */
export const validateObjectId = (req: Request, res: Response, next: NextFunction): void => {
  const id = req.params.id as string;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    sendError(res, HttpStatus.BAD_REQUEST, "Invalid task ID format");
    return;
  }

  next();
};
