import { TaskPriority } from "../constants";

type SortOrder = 1 | -1;
type SortObject = Record<string, SortOrder>;

// Priority weight map for custom sorting (High → 1, Medium → 2, Low → 3)
const PRIORITY_WEIGHT: Record<string, number> = {
  [TaskPriority.HIGH]: 1,
  [TaskPriority.MEDIUM]: 2,
  [TaskPriority.LOW]: 3,
};

/**
 * Map sort query param to a Mongoose-compatible sort object.
 *
 * Supported values:
 *  newest       → createdAt descending (default)
 *  oldest       → createdAt ascending
 *  dueDate_asc  → dueDate ascending
 *  dueDate_desc → dueDate descending
 *  priority     → priority high → low
 *  alphabetical → title A-Z
 */
export const buildSortOption = (sort?: string): SortObject => {
  const sortMap: Record<string, SortObject> = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    dueDate_asc: { dueDate: 1 },
    dueDate_desc: { dueDate: -1 },
    priority: { priority: 1 },   // We'll use the stored enum value; for true weight sorting see service layer
    alphabetical: { title: 1 },
  };

  return sortMap[sort || ""] || sortMap.newest;
};

/**
 * Get the numeric weight of a priority value (useful for in-memory sorting).
 */
export const getPriorityWeight = (priority: string): number => {
  return PRIORITY_WEIGHT[priority] ?? 99;
};
