import React, { useState } from 'react';
import StatsCards from '../components/task/StatsCards';
import FilterPanel from '../components/task/FilterPanel';
import TaskList from '../components/task/TaskList';
import TaskForm from '../components/task/TaskForm';
import Button from '../components/common/Button';
import Modal from '../components/common/Modal';
import { Plus, CheckSquare } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xl md:text-2xl">👋</span>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
              Welcome back to your workspace
            </h2>
          </div>
          <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed max-w-xl">
            Keep track of your active projects, prioritize your deliverables, and organize your daily work tasks seamlessly.
          </p>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsCreateOpen(true)}
          className="gap-2 self-start md:self-center py-2.5 shadow-md shadow-blue-500/10"
        >
          <Plus size={16} className="stroke-[2.5]" />
          Create Task
        </Button>
      </div>

      {/* Task Statistics */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-gray-700 dark:text-zinc-300 uppercase tracking-wider">
          Task Metrics Summary
        </h3>
        <StatsCards />
      </section>

      {/* Tasks Controls & Search */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <CheckSquare className="h-5 w-5 text-blue-600 dark:text-blue-400" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Your Task Checklist
          </h3>
        </div>
        <FilterPanel />
      </section>

      {/* Main Checklist Listing */}
      <section className="w-full">
        <TaskList />
      </section>

      {/* Create Task Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(null as any)}
        title="Add New Task"
      >
        <TaskForm onSubmitSuccess={() => setIsCreateOpen(false)} />
      </Modal>
    </div>
  );
};

export default Dashboard;
