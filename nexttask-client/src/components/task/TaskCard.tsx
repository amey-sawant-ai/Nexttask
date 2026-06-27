import React from 'react';
import type { Task } from '../../types/task';
import Card from '../common/Card';
import Badge from '../common/Badge';
import Button from '../common/Button';
import { Calendar, Edit3, Trash2 } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onEdit, onDelete }) => {
  const getPriorityBadgeVariant = (priority: Task['priority']) => {
    switch (priority) {
      case 'High':
        return 'danger';
      case 'Medium':
        return 'warning';
      case 'Low':
        return 'gray';
      default:
        return 'gray';
    }
  };

  const getStatusBadgeVariant = (status: Task['status']) => {
    switch (status) {
      case 'Completed':
        return 'success';
      case 'In Progress':
        return 'secondary';
      case 'Pending':
        return 'primary';
      default:
        return 'gray';
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isOverdue = (dateString?: string) => {
    if (!dateString || task.status === 'Completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = new Date(dateString);
    return dueDate < today;
  };

  const formattedDueDate = formatDate(task.dueDate);

  return (
    <Card hoverEffect className="flex flex-col h-full justify-between">
      <div className="space-y-3">
        {/* Badges / Header */}
        <div className="flex items-center justify-between gap-2">
          <Badge variant={getStatusBadgeVariant(task.status)}>
            {task.status}
          </Badge>
          <Badge variant={getPriorityBadgeVariant(task.priority)}>
            {task.priority} Priority
          </Badge>
        </div>

        {/* Title and Description */}
        <div className="space-y-1.5">
          <h4 className="text-base font-bold text-gray-900 dark:text-white line-clamp-1 leading-snug">
            {task.title}
          </h4>
          <p className="text-xs text-gray-500 dark:text-zinc-450 line-clamp-3 leading-relaxed min-h-[48px]">
            {task.description || 'No description provided.'}
          </p>
        </div>
      </div>

      {/* Due Date & Action Buttons Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-zinc-800/80 mt-4">
        {formattedDueDate ? (
          <div
            className={`flex items-center gap-1.5 text-xs font-semibold ${
              isOverdue(task.dueDate)
                ? 'text-red-500 dark:text-red-400'
                : 'text-gray-500 dark:text-zinc-400'
            }`}
          >
            <Calendar size={13} />
            <span>{formattedDueDate}</span>
            {isOverdue(task.dueDate) && (
              <span className="text-[10px] uppercase font-bold tracking-wider ml-1 animate-pulse">
                Overdue
              </span>
            )}
          </div>
        ) : (
          <div className="text-xs text-gray-400 dark:text-zinc-550 flex items-center gap-1.5">
            <Calendar size={13} />
            <span>No due date</span>
          </div>
        )}

        {/* Actions buttons */}
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(task)}
            className="p-2.5 rounded-lg border border-gray-150 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-500 hover:text-gray-900 dark:hover:text-white"
            title="Edit Task"
            aria-label="Edit Task"
          >
            <Edit3 size={14} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(task._id)}
            className="p-2.5 rounded-lg border border-gray-150 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-500 hover:text-red-500 dark:hover:text-rose-400"
            title="Delete Task"
            aria-label="Delete Task"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default TaskCard;
