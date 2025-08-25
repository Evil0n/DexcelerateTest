'use client';

import { useState } from 'react';

interface TestTask {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TestTaskFilters {
  search?: string;
  completed?: boolean;
  sortBy?: 'title' | 'createdAt' | 'updatedAt';
  sortOrder?: 'asc' | 'desc';
}

interface TestTaskListProps {
  tasks: TestTask[];
  onTaskToggle: (id: string) => void;
  onTaskDelete: (id: string) => void;
}

export default function TestTaskList({
  tasks,
  onTaskToggle,
  onTaskDelete,
}: TestTaskListProps) {
  const [filters, setFilters] = useState<TestTaskFilters>({});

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
    const { sortBy = 'createdAt', sortOrder = 'desc' } = filters;

    let aValue: string | number = a[sortBy];
    let bValue: string | number = b[sortBy];

    if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
      aValue = new Date(aValue).getTime();
      bValue = new Date(bValue).getTime();
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    }
    return aValue < bValue ? 1 : -1;
  });

  return (
    <div className='space-y-4'>
      <div className='flex gap-4 mb-6'>
        <input
          type='text'
          placeholder='Поиск по названию...'
          className='px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
          value={filters.search || ''}
          onChange={e =>
            setFilters((prev: TestTaskFilters) => ({
              ...prev,
              search: e.target.value,
            }))
          }
        />
        <select
          className='px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
          value={
            filters.completed === undefined ? '' : filters.completed.toString()
          }
          onChange={e =>
            setFilters((prev: TestTaskFilters) => ({
              ...prev,
              completed:
                e.target.value === '' ? undefined : e.target.value === 'true',
            }))
          }
        >
          <option value=''>Все задачи</option>
          <option value='false'>Не выполненные</option>
          <option value='true'>Выполненные</option>
        </select>
        <select
          className='px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
          value={filters.sortBy || 'createdAt'}
          onChange={e =>
            setFilters((prev: TestTaskFilters) => ({
              ...prev,
              sortBy: e.target.value as 'title' | 'createdAt' | 'updatedAt',
            }))
          }
        >
          <option value='title'>По названию</option>
          <option value='createdAt'>По дате создания</option>
          <option value='updatedAt'>По дате обновления</option>
        </select>
        <button
          onClick={() =>
            setFilters((prev: TestTaskFilters) => ({
              ...prev,
              sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc',
            }))
          }
          className='px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-md'
        >
          {filters.sortOrder === 'asc' ? '↑' : '↓'}
        </button>
      </div>

      <div className='space-y-3'>
        {sortedTasks.map(task => (
          <div
            key={task.id}
            className={`p-4 border rounded-lg ${
              task.completed
                ? 'bg-green-50 border-green-200'
                : 'bg-white border-gray-200'
            }`}
          >
            <div className='flex items-start justify-between'>
              <div className='flex-1'>
                <div className='flex items-center gap-3'>
                  <input
                    type='checkbox'
                    checked={task.completed}
                    onChange={() => onTaskToggle(task.id)}
                    className='w-4 h-4 text-blue-600 rounded focus:ring-blue-500'
                  />
                  <h3
                    className={`text-lg font-medium ${
                      task.completed
                        ? 'line-through text-gray-500'
                        : 'text-gray-900'
                    }`}
                  >
                    {task.title}
                  </h3>
                </div>
                <p
                  className={`mt-2 ${task.completed ? 'text-gray-400' : 'text-gray-600'}`}
                >
                  {task.description}
                </p>
                <div className='mt-2 text-sm text-gray-500'>
                  Создано:{' '}
                  {new Date(task.createdAt).toLocaleDateString('ru-RU')}
                  {task.updatedAt !== task.createdAt && (
                    <span className='ml-4'>
                      Обновлено:{' '}
                      {new Date(task.updatedAt).toLocaleDateString('ru-RU')}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => onTaskDelete(task.id)}
                className='ml-4 p-2 text-red-600 hover:bg-red-50 rounded-md'
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>

      {sortedTasks.length === 0 && (
        <div className='text-center py-8 text-gray-500'>
          {filters.search || filters.completed !== undefined
            ? 'Задачи не найдены по заданным фильтрам'
            : 'Задачи отсутствуют'}
        </div>
      )}
    </div>
  );
}
