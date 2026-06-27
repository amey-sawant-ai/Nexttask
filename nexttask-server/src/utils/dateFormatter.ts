/**
 * Format a Date to a human-readable ISO-like string (YYYY-MM-DD HH:mm:ss).
 */
export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  if (isNaN(d.getTime())) return "Invalid Date";

  return d.toISOString().replace("T", " ").substring(0, 19);
};

/**
 * Check if a value is a valid date string.
 */
export const isValidDate = (value: string): boolean => {
  const d = new Date(value);
  return !isNaN(d.getTime());
};
