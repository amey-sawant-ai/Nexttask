import { Schema, model } from "mongoose";
import { ITask } from "../interfaces/task.interface";
import { TaskStatus, TaskPriority, VALIDATION } from "../constants";

const taskSchema = new Schema<ITask>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Task must belong to a user"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [VALIDATION.TITLE_MIN_LENGTH, `Title must be at least ${VALIDATION.TITLE_MIN_LENGTH} characters`],
      maxlength: [VALIDATION.TITLE_MAX_LENGTH, `Title must not exceed ${VALIDATION.TITLE_MAX_LENGTH} characters`],
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    status: {
      type: String,
      enum: {
        values: Object.values(TaskStatus),
        message: "Status must be one of: Pending, In Progress, Completed",
      },
      default: TaskStatus.PENDING,
    },
    priority: {
      type: String,
      enum: {
        values: Object.values(TaskPriority),
        message: "Priority must be one of: Low, Medium, High",
      },
      default: TaskPriority.MEDIUM,
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

// ── Indexes for query performance ────────────────────────────
taskSchema.index({ user: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ createdAt: -1 });
taskSchema.index({ title: 1 });

const Task = model<ITask>("Task", taskSchema);

export default Task;
