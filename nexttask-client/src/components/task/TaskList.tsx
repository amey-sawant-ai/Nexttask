import React, { useState } from 'react';
import { useTasks } from '../../context/TaskContext';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';
import { SkeletonLoader } from '../common/Loader';
import EmptyState from '../common/EmptyState';
import Modal from '../common/Modal';
import ConfirmDialog from '../common/ConfirmDialog';
import Button from '../common/Button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Task } from '../../types/task';

export const TaskList: React.FC = () => {
  const {
    tasks,
    loading,
    search,
    statusFilter,
    priorityFilter,
    resetFilters,
    pagination,
    page,
    setPage,
    deleteTask,
  } = useTasks();

  // Modals state
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  // Pagination controls
  const handlePrevPage = () => {
    if (pagination?.hasPreviousPage) {
      setPage(page - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination?.hasNextPage) {
      setPage(page + 1);
    }
  };

  // Determine empty state type
  const getEmptyStateType = () => {
    if (search.trim()) return 'search';
    if (statusFilter !== 'All' || priorityFilter !== 'All') return 'filter';
    return 'tasks';
  };

  if (loading && tasks.length === 0) {
    return <SkeletonLoader cardsCount={6} />;
  }

  if (tasks.length === 0) {
    return <EmptyState type={getEmptyStateType()} onReset={resetFilters} />;
  }

  return (
    <div className="space-y-6 w-full">
      {/* Task Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map((task) => (
          <div key={task._id} className="animate-fadeIn">
            <TaskCard
              task={task}
              onEdit={(t) => setEditingTask(t)}
              onDelete={(id) => setDeletingTaskId(id)}
            />
          </div>
        ))}
      </div>

      {/* Pagination Controls */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-6">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePrevPage}
            disabled={!pagination.hasPreviousPage}
            className="p-2 rounded-lg"
            aria-label="Previous Page"
          >
            <ChevronLeft size={16} />
          </Button>

          <span className="text-sm font-semibold text-gray-600 dark:text-zinc-400">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={handleNextPage}
            disabled={!pagination.hasNextPage}
            className="p-2 rounded-lg"
            aria-label="Next Page"
          >
            <ChevronRight size={16} />
          </Button>
        </div>
      )}

      {/* Edit Task Modal */}
      <Modal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        title="Edit Task Details"
      >
        {editingTask && (
          <TaskForm
            task={editingTask}
            onSubmitSuccess={() => setEditingTask(null)}
          />
        )}
      </Modal>

      {/* Delete Task Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deletingTaskId}
        onClose={() => setDeletingTaskId(null)}
        onConfirm={() => {
          if (deletingTaskId) {
            deleteTask(deletingTaskId);
          }
        }}
        title="Delete Task"
        message="Are you absolutely sure you want to delete this task? This action is permanent and cannot be undone."
      />
    </div>
  );
};

export default TaskList;
