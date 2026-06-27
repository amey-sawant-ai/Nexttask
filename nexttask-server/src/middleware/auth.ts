import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model";
import { AppError } from "./errorHandler";
import { HttpStatus } from "../constants";
import { IUser } from "../interfaces/user.interface";

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

interface DecodedToken {
  id: string;
  iat: number;
  exp: number;
}

/**
 * Authentication check middleware protecting private API routes
 */
export const protect = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    let token: string | undefined;

    // 1. Get token from authorization headers
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(new AppError("You are not logged in. Please log in to get access.", HttpStatus.UNAUTHORIZED));
    }

    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "default-secret-key") as DecodedToken;

    // 3. Check if user still exists
    const currentUser = await User.findById(decoded.id).select("+password"); // optionally fetch password if needed, but select("-password") is cleaner.
    const userWithoutPassword = await User.findById(decoded.id);

    if (!userWithoutPassword) {
      return next(new AppError("The user belonging to this token no longer exists.", HttpStatus.UNAUTHORIZED));
    }

    // 4. Grant access to protected route by attaching user
    req.user = userWithoutPassword;
    next();
  } catch (error: any) {
    if (error.name === "JsonWebTokenError") {
      return next(new AppError("Invalid token. Please log in again.", HttpStatus.UNAUTHORIZED));
    }
    if (error.name === "TokenExpiredError") {
      return next(new AppError("Your token has expired. Please log in again.", HttpStatus.UNAUTHORIZED));
    }
    next(error);
  }
};
