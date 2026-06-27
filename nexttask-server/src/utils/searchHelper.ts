import { ITask } from "../interfaces/task.interface";

/**
 * Build a case-insensitive regex filter on the title field.
 * Returns an empty object when no search term is provided.
 */
export const buildSearchFilter = (search?: string): Record<string, unknown> => {
  if (!search || !search.trim()) {
    return {};
  }

  return {
    title: { $regex: search.trim(), $options: "i" },
  };
};
