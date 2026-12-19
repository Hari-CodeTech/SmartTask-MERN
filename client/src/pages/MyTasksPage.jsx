import { useCallback, useEffect, useState } from 'react';
import { CheckSquare, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { taskApi } from '../api/taskApi';
import { projectApi } from '../api/projectApi';
import { getApiErrorMessage } from '../api/client';
import { useDebounce } from '../hooks/useDebounce';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { TaskFilterBar } from '../components/tasks/TaskFilterBar';
import { TaskListTable } from '../components/tasks/TaskListTable';
import { TaskFormModal } from '../components/tasks/TaskFormModal';

export const MyTasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    sortBy: 'dueDate',
    order: 'asc',
  });
  const debouncedSearch = useDebounce(filters.search, 300);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        sortBy: filters.sortBy,
        order: filters.order,
        limit: 100,
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;

      const [tasksRes, projectsRes] = await Promise.all([
        taskApi.list(params),
        projectApi.list({ limit: 100 }),
      ]);

      setTasks(tasksRes.data);
      setProjects(projectsRes.data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load tasks'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, filters.status, filters.priority, filters.sortBy, filters.order]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleSaveTask = async (payload, projectId) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await taskApi.update(editingTask._id, payload);
        toast.success('Task updated');
      } else {
        await taskApi.create(projectId, payload);
        toast.success('Task created');
      }
      setModalOpen(false);
      setEditingTask(null);
      await fetchTasks();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save task'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, status) => {
    try {
      await taskApi.updateStatus(taskId, status);
      toast.success('Status updated');
      await fetchTasks();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status'));
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await taskApi.remove(deleteTarget._id);
      toast.success('Task deleted');
      setDeleteTarget(null);
      await fetchTasks();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete task'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
          <p className="mt-1 text-sm text-slate-500">
            View, filter, and prioritize tasks across all your projects.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" />
          New Task
        </button>
      </div>

      <TaskFilterBar filters={filters} onChange={setFilters} />

      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title="No matching tasks"
          description={
            projects.length === 0
              ? 'Create a project first before adding tasks.'
              : 'Try adjusting your filters or create a new task.'
          }
        />
      ) : (
        <TaskListTable
          tasks={tasks}
          showProject
          onEdit={(t) => {
            setEditingTask(t);
            setModalOpen(true);
          }}
          onDelete={(t) => setDeleteTarget(t)}
          onStatusChange={handleStatusChange}
        />
      )}

      <TaskFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialData={editingTask}
        projects={projects}
        requireProjectSelect={false}
        submitting={submitting}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message={`Delete "${deleteTarget?.title}" permanently?`}
        loading={submitting}
      />
    </div>
  );
};
