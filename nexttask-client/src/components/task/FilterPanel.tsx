import React from 'react';
import { useTasks } from '../../context/TaskContext';
import { Search, RotateCcw } from 'lucide-react';
import Select from '../common/Select';
import Button from '../common/Button';

export const FilterPanel: React.FC = () => {
  const {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    sortBy,
    setSortBy,
    resetFilters,
  } = useTasks();

  const statusOptions = [
    { label: 'All Statuses', value: 'All' },
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Completed', value: 'Completed' },
  ];

  const priorityOptions = [
    { label: 'All Priorities', value: 'All' },
    { label: 'Low', value: 'Low' },
    { label: 'Medium', value: 'Medium' },
    { label: 'High', value: 'High' },
  ];

  const sortOptions = [
    { label: 'Newest First', value: 'newest' },
    { label: 'Oldest First', value: 'oldest' },
    { label: 'Alphabetical', value: 'alphabetical' },
    { label: 'Priority: High to Low', value: 'priority' },
    { label: 'Due Date: Ascending', value: 'dueDate_asc' },
    { label: 'Due Date: Descending', value: 'dueDate_desc' },
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const isFiltered = search !== '' || statusFilter !== 'All' || priorityFilter !== 'All' || sortBy !== 'newest';

  return (
    <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm w-full flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Search Input Box */}
      <div className="relative flex-1 max-w-md w-full">
        <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 dark:text-zinc-500">
          <Search size={18} />
        </span>
        <input
          type="text"
          value={search}
          onChange={handleSearchChange}
          placeholder="Search tasks by title..."
          className="w-full pl-10 pr-4 py-2 text-sm bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-850 rounded-lg outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:text-white"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-gray-400 hover:text-gray-600 dark:hover:text-zinc-300"
          >
            Clear
          </button>
        )}
      </div>

      {/* Filters and sorting group */}
      <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
        <div className="w-full sm:w-[150px]">
          <Select
            options={statusOptions}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by Status"
          />
        </div>
        <div className="w-full sm:w-[150px]">
          <Select
            options={priorityOptions}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            aria-label="Filter by Priority"
          />
        </div>
        <div className="w-full sm:w-[180px]">
          <Select
            options={sortOptions}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort options"
          />
        </div>

        {/* Reset button */}
        {isFiltered && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
            className="w-full sm:w-auto gap-2 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 p-2.5 rounded-lg border border-gray-150 dark:border-zinc-800"
          >
            <RotateCcw size={16} />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
};

export default FilterPanel;
