import { PAGINATION } from "../constants";
import { IPaginationMeta } from "../interfaces/task.interface";

/**
 * Parse and clamp page / limit query params.
 */
export const getPagination = (
  page?: string,
  limit?: string
): { skip: number; limit: number; page: number } => {
  const parsedPage = Math.max(parseInt(page || "", 10) || PAGINATION.DEFAULT_PAGE, 1);
  const parsedLimit = Math.min(
    Math.max(parseInt(limit || "", 10) || PAGINATION.DEFAULT_LIMIT, 1),
    PAGINATION.MAX_LIMIT
  );

  return {
    page: parsedPage,
    limit: parsedLimit,
    skip: (parsedPage - 1) * parsedLimit,
  };
};

/**
 * Build pagination metadata from total count and current page/limit.
 */
export const getPaginationMeta = (
  totalTasks: number,
  currentPage: number,
  limit: number
): IPaginationMeta => {
  const totalPages = Math.ceil(totalTasks / limit) || 1;

  return {
    totalTasks,
    currentPage,
    totalPages,
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
  };
};
