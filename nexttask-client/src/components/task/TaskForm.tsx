import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Task, CreateTaskInput } from '../../types/task';
import { useTasks } from '../../context/TaskContext';
import Input from '../common/Input';
import Textarea from '../common/Textarea';
import Select from '../common/Select';
import Button from '../common/Button';

const taskSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters')
    .max(100, 'Title must not exceed 100 characters')
    .refine((val) => val.trim() !== '', 'Title is required'),
  description: z.string().optional(),
  status: z.enum(['Pending', 'In Progress', 'Completed'] as const),
  priority: z.enum(['Low', 'Medium', 'High'] as const),
  dueDate: z
    .string()
    .optional()
    .refine((val) => !val || !isNaN(Date.parse(val)), 'Due date must be a valid date'),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface TaskFormProps {
  task?: Task; // If provided, we are in Edit mode
  onSubmitSuccess?: () => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ task, onSubmitSuccess }) => {
  const { createTask, updateTask } = useTasks();
  const isEdit = !!task;

  // Format dueDate for HTML5 Date input (YYYY-MM-DD)
  const formatInputDate = (isoString?: string) => {
    if (!isoString) return '';
    return new Date(isoString).toISOString().split('T')[0];
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      status: 'Pending',
      priority: 'Medium',
      dueDate: '',
    },
  });

  // Pre-fill form values when editing a task
  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description || '',
        status: task.status,
        priority: task.priority,
        dueDate: formatInputDate(task.dueDate),
      });
    } else {
      reset({
        title: '',
        description: '',
        status: 'Pending',
        priority: 'Medium',
        dueDate: '',
      });
    }
  }, [task, reset]);

  const onSubmit = async (values: TaskFormValues) => {
    // Sanitize values
    const payload: CreateTaskInput = {
      title: values.title.trim(),
      description: values.description?.trim(),
      status: values.status,
      priority: values.priority,
      // If dueDate is empty string, send undefined or null.
      // Backend handles null correctly.
      dueDate: values.dueDate && values.dueDate.trim() !== '' ? new Date(values.dueDate).toISOString() : undefined,
    };

    let success = false;
    if (isEdit && task) {
      success = await updateTask(task._id, payload);
    } else {
      success = await createTask(payload);
    }

    if (success) {
      if (!isEdit) {
        // Reset form for create mode
        reset({
          title: '',
          description: '',
          status: 'Pending',
          priority: 'Medium',
          dueDate: '',
        });
      }
      onSubmitSuccess?.();
    }
  };

  const statusOptions = [
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Completed', value: 'Completed' },
  ];

  const priorityOptions = [
    { label: 'Low', value: 'Low' },
    { label: 'Medium', value: 'Medium' },
    { label: 'High', value: 'High' },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Task Title"
        placeholder="e.g. Prepare client onboarding deck"
        error={errors.title?.message}
        {...register('title')}
      />

      <Textarea
        label="Description (Optional)"
        placeholder="Provide a brief summary of this task..."
        error={errors.description?.message}
        {...register('description')}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Select
          label="Status"
          options={statusOptions}
          error={errors.status?.message}
          {...register('status')}
        />

        <Select
          label="Priority"
          options={priorityOptions}
          error={errors.priority?.message}
          {...register('priority')}
        />
      </div>

      <Input
        label="Due Date (Optional)"
        type="date"
        error={errors.dueDate?.message}
        {...register('dueDate')}
      />

      <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-zinc-800">
        <Button
          type="submit"
          variant={isEdit ? 'secondary' : 'primary'}
          className="w-full sm:w-auto"
          isLoading={isSubmitting}
        >
          {isEdit ? 'Save Changes' : 'Create Task'}
        </Button>
      </div>
    </form>
  );
};

export default TaskForm;
