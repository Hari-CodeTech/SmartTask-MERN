import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TaskFormModal } from '../components/tasks/TaskFormModal';

describe('TaskFormModal', () => {
  it('creates a personal task without requiring a project', () => {
    const onSubmit = vi.fn();

    render(
      <TaskFormModal
        isOpen
        onClose={vi.fn()}
        onSubmit={onSubmit}
        projects={[]}
        requireProjectSelect={false}
      />
    );

    fireEvent.change(screen.getByLabelText(/Task Title/i), {
      target: { value: 'Prepare technical assessment' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Prepare technical assessment',
        status: 'todo',
        priority: 'medium',
        dueDate: null,
        tags: [],
      }),
      ''
    );
  });
});
