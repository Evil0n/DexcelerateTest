'use client';

import { useState } from 'react';

interface TestTask {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface TestTaskFilters {
  search?: string;
  completed?: boolean;
}

interface TestTaskTableProps {
  tasks: TestTask[];
  onTaskToggle: (id: string) => void;
  onTaskDelete: (id: string) => void;
}

export default function TestTaskTable({
  tasks,
  onTaskToggle,
  onTaskDelete,
}: TestTaskTableProps) {
  const [filters, setFilters] = useState<TestTaskFilters>({});
  const [sortBy, setSortBy] = useState<'title' | 'createdAt' | 'updatedAt'>(
    'createdAt'
  );
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredTasks = tasks.filter(task => {
    if (filters.completed !== undefined && task.completed !== filters.completed)
      return false;
    if (
      filters.search &&
      !task.title.toLowerCase().includes(filters.search.toLowerCase())
    )
      return false;
    return true;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    let aValue: string | number;
    let bValue: string | number;

    if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
      aValue = a[sortBy].getTime();
      bValue = b[sortBy].getTime();
    } else {
      aValue = a[sortBy] as string;
      bValue = b[sortBy] as string;
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    }
    return aValue < bValue ? 1 : -1;
  });

  const handleSort = (field: 'title' | 'createdAt' | 'updatedAt') => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return 'now';
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('ru-RU', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPriorityColor = (task: TestTask) => {
    const timeSinceUpdate = Date.now() - task.updatedAt.getTime();
    const hoursSinceUpdate = timeSinceUpdate / (1000 * 60 * 60);

    if (hoursSinceUpdate > 24) return 'bg-red-500';
    if (hoursSinceUpdate > 12) return 'bg-orange-500';
    if (hoursSinceUpdate > 6) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const TaskRow = ({ task }: { task: TestTask }) => (
    <div className='flex items-center border-b border-gray-700 hover:bg-gray-800 transition-colors'>
      <div className='flex-1 px-4 py-3'>
        <div className='flex items-center gap-3'>
          <div
            className={`w-2 h-2 rounded-full ${getPriorityColor(task)}`}
            title={`Обновлено ${formatTimeAgo(task.updatedAt)} назад`}
          />
          <div>
            <div className='font-medium text-white'>{task.title}</div>
            <div className='text-sm text-gray-400'>{task.description}</div>
          </div>
        </div>
      </div>

      <div className='w-32 px-4 py-3 text-sm text-gray-300'>
        {formatDate(task.createdAt)}
      </div>

      <div className='w-32 px-4 py-3 text-sm text-gray-300'>
        {formatDate(task.updatedAt)}
      </div>

      <div className='w-24 px-4 py-3'>
        <button
          onClick={() => onTaskToggle(task.id)}
          className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
            task.completed
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
          }`}
        >
          {task.completed ? 'Completed' : 'Pending'}
        </button>
      </div>

      <div className='w-20 px-4 py-3'>
        <button
          onClick={() => onTaskDelete(task.id)}
          className='px-3 py-1 bg-red-600 text-white rounded text-sm font-medium hover:bg-red-700 transition-colors'
        >
          Delete
        </button>
      </div>
    </div>
  );

  return (
    <div className='bg-gray-900 rounded-lg overflow-hidden'>
      {/* Фильтры */}
      <div className='p-4 bg-gray-800 border-b border-gray-700'>
        <div className='flex flex-wrap gap-4 items-center'>
          <input
            type='text'
            placeholder='Поиск по названию...'
            value={filters.search || ''}
            onChange={e =>
              setFilters(prev => ({ ...prev, search: e.target.value }))
            }
            className='px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500'
          />

          <select
            value={
              filters.completed === undefined
                ? ''
                : filters.completed.toString()
            }
            onChange={e =>
              setFilters(prev => ({
                ...prev,
                completed:
                  e.target.value === '' ? undefined : e.target.value === 'true',
              }))
            }
            className='px-3 py-2 bg-gray-700 border border-gray-600 rounded text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
          >
            <option value=''>Все задачи</option>
            <option value='true'>Завершенные</option>
            <option value='false'>Незавершенные</option>
          </select>
        </div>
      </div>

      {/* Заголовок таблицы */}
      <div className='bg-gray-800 border-b border-gray-700'>
        <div className='flex items-center text-sm font-medium text-gray-300'>
          <div className='flex-1 px-4 py-3'>Задача</div>
          <div
            className='w-32 px-4 py-3 cursor-pointer hover:text-white'
            onClick={() => handleSort('createdAt')}
          >
            Создано{' '}
            {sortBy === 'createdAt' && (sortOrder === 'asc' ? '↑' : '↓')}
          </div>
          <div
            className='w-32 px-4 py-3 cursor-pointer hover:text-white'
            onClick={() => handleSort('updatedAt')}
          >
            Обновлено{' '}
            {sortBy === 'updatedAt' && (sortOrder === 'asc' ? '↑' : '↓')}
          </div>
          <div className='w-24 px-4 py-3'>Статус</div>
          <div className='w-20 px-4 py-3'>Действия</div>
        </div>
      </div>

      {/* Обычная таблица */}
      <div className='max-h-96 overflow-y-auto'>
        {sortedTasks.map(task => (
          <TaskRow key={task.id} task={task} />
        ))}
      </div>

      {/* Пустое состояние */}
      {sortedTasks.length === 0 && (
        <div className='text-center py-12 text-gray-400'>
          {filters.search || filters.completed !== undefined
            ? 'Задачи не найдены'
            : 'Нет задач'}
        </div>
      )}
    </div>
  );
}
