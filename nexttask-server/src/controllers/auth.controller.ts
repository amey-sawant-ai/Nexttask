import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model";
import { AppError } from "../middleware/errorHandler";
import { HttpStatus } from "../constants";
import { sendSuccess } from "../utils/responseFormatter";

const signToken = (id: string): string => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || "default-secret-key",
    {
      expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as any,
    }
  );
};

/**
 * Register a new user
 */
export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    // Simple manual validation
    if (!name || !email || !password) {
      return next(new AppError("Please provide name, email, and password", HttpStatus.BAD_REQUEST));
    }

    if (password.length < 6) {
      return next(new AppError("Password must be at least 6 characters", HttpStatus.BAD_REQUEST));
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError("Email is already registered", HttpStatus.BAD_REQUEST));
    }

    // Create user
    const newUser = await User.create({
      name,
      email,
      password,
    });

    // Generate token
    const token = signToken(newUser._id.toString());

    // Remove password from output
    const userObj = newUser.toObject();
    delete userObj.password;

    sendSuccess(res, HttpStatus.CREATED, "User registered successfully", { user: userObj, token });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Authenticate user & login
 */
export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return next(new AppError("Please provide email and password", HttpStatus.BAD_REQUEST));
    }

    // Check if user exists & select password explicitly since it was excluded
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return next(new AppError("Invalid email or password", HttpStatus.UNAUTHORIZED));
    }

    // Verify password
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return next(new AppError("Invalid email or password", HttpStatus.UNAUTHORIZED));
    }

    // Generate token
    const token = signToken(user._id.toString());

    // Remove password from response
    const userObj = user.toObject();
    delete userObj.password;

    sendSuccess(res, HttpStatus.OK, "User logged in successfully", { user: userObj, token });
  } catch (error: any) {
    next(error);
  }
};

/**
 * Get current authenticated user details
 */
export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      return next(new AppError("User not found on request context", HttpStatus.UNAUTHORIZED));
    }
    sendSuccess(res, HttpStatus.OK, "Current user retrieved successfully", req.user);
  } catch (error: any) {
    next(error);
  }
};
