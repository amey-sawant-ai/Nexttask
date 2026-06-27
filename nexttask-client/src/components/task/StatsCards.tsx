import React from 'react';
import { useTasks } from '../../context/TaskContext';
import Card from '../common/Card';
import { ClipboardList, Clock, CheckCircle2, AlertOctagon, TrendingUp } from 'lucide-react';

export const StatsCards: React.FC = () => {
  const { stats, statsLoading } = useTasks();

  if (statsLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="h-28 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm animate-pulse" />
        ))}
      </div>
    );
  }

  const statItems = [
    {
      label: 'Total Tasks',
      value: stats?.totalTasks ?? 0,
      icon: <ClipboardList className="h-5 w-5" />,
      colorClass: 'text-blue-500 bg-blue-50 dark:bg-blue-900/10 dark:text-blue-400',
    },
    {
      label: 'In Progress',
      value: stats?.inProgressTasks ?? 0,
      icon: <Clock className="h-5 w-5" />,
      colorClass: 'text-purple-500 bg-purple-50 dark:bg-purple-900/10 dark:text-purple-400',
    },
    {
      label: 'Completed',
      value: stats?.completedTasks ?? 0,
      icon: <CheckCircle2 className="h-5 w-5" />,
      colorClass: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/10 dark:text-emerald-400',
    },
    {
      label: 'High Priority',
      value: stats?.highPriorityTasks ?? 0,
      icon: <AlertOctagon className="h-5 w-5" />,
      colorClass: 'text-rose-500 bg-rose-50 dark:bg-rose-900/10 dark:text-rose-400',
    },
  ];

  const completionPercent = stats?.completionPercentage ?? 0;

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Cards grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        {statItems.map((item, idx) => (
          <Card key={idx} className="flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`p-3 rounded-xl ${item.colorClass}`}>
              {item.icon}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-gray-500 dark:text-zinc-400">
                {item.label}
              </span>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {item.value}
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* Progress section */}
      <Card className="flex flex-col md:flex-row items-center gap-6 py-4 px-6">
        <div className="p-3 bg-amber-50 dark:bg-amber-950/10 text-amber-500 rounded-xl flex-shrink-0">
          <TrendingUp className="h-6 w-6" />
        </div>
        <div className="flex-1 w-full space-y-2">
          <div className="flex justify-between items-center text-sm font-semibold">
            <span className="text-gray-600 dark:text-zinc-300">Completion Progress</span>
            <span className="text-gray-900 dark:text-white">{completionPercent}%</span>
          </div>
          <div className="w-full bg-gray-150 dark:bg-zinc-800 rounded-full h-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>
      </Card>
    </div>
  );
};

export default StatsCards;
