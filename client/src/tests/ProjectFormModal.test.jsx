import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';

describe('ProjectFormModal', () => {
  it('shows validation error when submitted with short name', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <ProjectFormModal
        isOpen
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    await user.click(screen.getByRole('button', { name: 'Create Project' }));
    expect(screen.getByRole('alert')).toHaveTextContent('at least 2 characters');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid project payload', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <ProjectFormModal
        isOpen
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    await user.type(screen.getByLabelText(/Project Name/i), 'API Refactor');
    await user.type(screen.getByLabelText(/Description/i), 'Clean up Express routes');
    await user.click(screen.getByRole('button', { name: 'Create Project' }));

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'API Refactor',
      description: 'Clean up Express routes',
      status: 'active',
      color: '#3B82F6',
      dueDate: null,
    });
  });
});
