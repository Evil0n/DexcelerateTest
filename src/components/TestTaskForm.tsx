'use client';

import { useState } from 'react';

interface TestTaskFormData {
  title: string;
  description: string;
}

interface TestTaskFormProps {
  onSubmit: (data: TestTaskFormData) => void;
  onCancel?: () => void;
}

export default function TestTaskForm({
  onSubmit,
  onCancel,
}: TestTaskFormProps) {
  const [formData, setFormData] = useState<TestTaskFormData>({
    title: '',
    description: '',
  });
  const [errors, setErrors] = useState<Partial<TestTaskFormData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<TestTaskFormData> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Название обязательно';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Описание обязательно';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onSubmit(formData);
      setFormData({ title: '', description: '' });
      setErrors({});
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      setFormData({ title: '', description: '' });
      setErrors({});
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className='space-y-4 p-6 bg-gray-800 rounded-lg border border-gray-700'
    >
      <div>
        <label
          htmlFor='title'
          className='block text-sm font-medium text-gray-200 mb-2'
        >
          Название задачи *
        </label>
        <input
          type='text'
          id='title'
          value={formData.title}
          onChange={e =>
            setFormData((prev: TestTaskFormData) => ({
              ...prev,
              title: e.target.value,
            }))
          }
          className={`w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.title ? 'border-red-500' : 'border-gray-600'
          }`}
          placeholder='Введите название задачи'
        />
        {errors.title && (
          <p className='mt-1 text-sm text-red-400'>{errors.title}</p>
        )}
      </div>

      <div>
        <label
          htmlFor='description'
          className='block text-sm font-medium text-gray-200 mb-2'
        >
          Описание задачи *
        </label>
        <textarea
          id='description'
          value={formData.description}
          onChange={e =>
            setFormData((prev: TestTaskFormData) => ({
              ...prev,
              description: e.target.value,
            }))
          }
          rows={3}
          className={`w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.description ? 'border-red-500' : 'border-gray-600'
          }`}
          placeholder='Введите описание задачи'
        />
        {errors.description && (
          <p className='mt-1 text-sm text-red-400'>{errors.description}</p>
        )}
      </div>

      <div className='flex gap-3 pt-2'>
        <button
          type='submit'
          className='px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
        >
          Добавить задачу
        </button>
        <button
          type='button'
          onClick={handleCancel}
          className='px-4 py-2 bg-gray-600 text-gray-200 rounded-md hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2'
        >
          Отмена
        </button>
      </div>
    </form>
  );
}
