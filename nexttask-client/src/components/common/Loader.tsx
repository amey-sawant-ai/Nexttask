import React from 'react';

export const LoadingSpinner: React.FC<{ size?: 'sm' | 'md' | 'lg'; className?: string }> = ({
  size = 'md',
  className = '',
}) => {
  const sizes = {
    sm: 'h-4 w-4 stroke-[3]',
    md: 'h-8 w-8 stroke-[2]',
    lg: 'h-12 w-12 stroke-[2]',
  };

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <svg
        className={`animate-spin text-blue-600 dark:text-blue-400 ${sizes[size]}`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </div>
  );
};

export const SkeletonLoader: React.FC<{ cardsCount?: number }> = ({ cardsCount = 3 }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
      {Array.from({ length: cardsCount }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm animate-pulse space-y-4"
        >
          <div className="flex justify-between items-start">
            <div className="h-5 bg-gray-200 dark:bg-zinc-800 rounded w-2/3" />
            <div className="h-5 bg-gray-200 dark:bg-zinc-800 rounded w-16" />
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-full" />
            <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-5/6" />
          </div>
          <div className="flex justify-between items-center pt-2">
            <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-24" />
            <div className="flex gap-2">
              <div className="h-8 bg-gray-200 dark:bg-zinc-800 rounded w-12" />
              <div className="h-8 bg-gray-200 dark:bg-zinc-800 rounded w-12" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export const PageLoader: React.FC = () => {
  return (
    <div className="flex flex-col gap-4 items-center justify-center min-h-[50vh] w-full">
      <LoadingSpinner size="lg" />
      <span className="text-sm font-semibold text-gray-500 dark:text-gray-400 animate-pulse">
        Loading NextTask...
      </span>
    </div>
  );
};
export default LoadingSpinner;
