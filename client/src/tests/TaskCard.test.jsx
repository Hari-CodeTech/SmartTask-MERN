import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TaskCard } from '../components/tasks/TaskCard';

describe('TaskCard', () => {
  const baseTask = {
    _id: 'task-1',
    title: 'Prepare architecture slides',
    description: 'Summarize MERN layers and schema design',
    status: 'in_progress',
    priority: 'high',
    dueDate: '2020-01-01T00:00:00.000Z', // past date -> overdue
    tags: ['docs', 'review'],
  };

  it('renders title, priority badge, tags, and overdue indicator', () => {
    render(
      <TaskCard
        task={baseTask}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={vi.fn()}
      />
    );

    expect(screen.getByText('Prepare architecture slides')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('#docs')).toBeInTheDocument();
    expect(screen.getByText(/Overdue/)).toBeInTheDocument();
  });

  it('does not show overdue when task status is done', () => {
    render(
      <TaskCard
        task={{ ...baseTask, status: 'done' }}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={vi.fn()}
      />
    );

    expect(screen.queryByText(/Overdue/)).not.toBeInTheDocument();
  });

  it('invokes onStatusChange when status dropdown changes', async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn();

    render(
      <TaskCard
        task={baseTask}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
        onStatusChange={onStatusChange}
      />
    );

    await user.selectOptions(
      screen.getByLabelText('Change status for Prepare architecture slides'),
      'done'
    );

    expect(onStatusChange).toHaveBeenCalledWith('task-1', 'done');
  });
});
