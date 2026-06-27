import React from 'react';
import { ClipboardList, SearchX, FilterX } from 'lucide-react';
import Button from './Button';

interface EmptyStateProps {
  type?: 'tasks' | 'search' | 'filter';
  onReset?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  type = 'tasks',
  onReset,
}) => {
  const configs = {
    tasks: {
      icon: <ClipboardList className="h-16 w-16 text-blue-500/70 dark:text-blue-400/50" />,
      title: 'No tasks tracking yet',
      desc: 'Get started by creating your first task to stay organized and productive!',
      button: null,
    },
    search: {
      icon: <SearchX className="h-16 w-16 text-zinc-400/70 dark:text-zinc-500/50" />,
      title: 'No matches found',
      desc: "We couldn't find any tasks matching your search query. Try typing something else.",
      button: onReset ? (
        <Button variant="outline" size="sm" onClick={onReset} className="mt-2">
          Clear Search
        </Button>
      ) : null,
    },
    filter: {
      icon: <FilterX className="h-16 w-16 text-purple-500/70 dark:text-purple-400/50" />,
      title: 'No filtered results',
      desc: 'No tasks match the active filter criteria. Try resetting or selecting different filters.',
      button: onReset ? (
        <Button variant="outline" size="sm" onClick={onReset} className="mt-2">
          Reset Filters
        </Button>
      ) : null,
    },
  };

  const current = configs[type];

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-50/50 dark:bg-zinc-900/30 border border-dashed border-gray-250 dark:border-zinc-800 rounded-2xl w-full min-h-[300px]">
      <div className="mb-4 animate-bounce duration-1000">{current.icon}</div>
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1.5">
        {current.title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm mb-4 leading-relaxed">
        {current.desc}
      </p>
      {current.button}
    </div>
  );
};

export default EmptyState;
