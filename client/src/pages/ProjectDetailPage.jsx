import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Kanban, List, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { projectApi } from '../api/projectApi';
import { taskApi } from '../api/taskApi';
import { getApiErrorMessage } from '../api/client';
import { useDebounce } from '../hooks/useDebounce';
import { formatDate, getCompletionPercent } from '../utils/formatters';
import { StatusBadge } from '../components/common/Badge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { ProjectFormModal } from '../components/projects/ProjectFormModal';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { TaskListTable } from '../components/tasks/TaskListTable';
import { TaskFormModal } from '../components/tasks/TaskFormModal';
import { TaskFilterBar } from '../components/tasks/TaskFilterBar';

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('board'); // 'board' | 'list'

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    sortBy: 'createdAt',
    order: 'desc',
  });
  const debouncedSearch = useDebounce(filters.search, 300);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [defaultTaskStatus, setDefaultTaskStatus] = useState('todo');
  const [editingTask, setEditingTask] = useState(null);
  const [deleteProjectConfirm, setDeleteProjectConfirm] = useState(false);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const taskParams = {
        projectId: id,
        sortBy: filters.sortBy,
        order: filters.order,
        limit: 100,
      };
      if (debouncedSearch.trim()) taskParams.search = debouncedSearch.trim();
      if (filters.status) taskParams.status = filters.status;
      if (filters.priority) taskParams.priority = filters.priority;

      const [projRes, tasksRes] = await Promise.all([
        projectApi.getById(id),
        taskApi.list(taskParams),
      ]);

      setProject(projRes.data);
      setTasks(tasksRes.data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to load project details'));
      navigate('/projects', { replace: true });
    } finally {
      setLoading(false);
    }
  }, [id, debouncedSearch, filters.status, filters.priority, filters.sortBy, filters.order, navigate]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSaveTask = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTask) {
        await taskApi.update(editingTask._id, payload);
        toast.success('Task updated');
      } else {
        await taskApi.create(id, payload);
        toast.success('Task created');
      }
      setTaskModalOpen(false);
      setEditingTask(null);
      await fetchData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Could not save task'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      await taskApi.updateStatus(taskId, nextStatus);
      toast.success('Status updated');
      await fetchData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status'));
    }
  };

  const handleDeleteTask = async () => {
    if (!deleteTaskTarget) return;
    setSubmitting(true);
    try {
      await taskApi.remove(deleteTaskTarget._id);
      toast.success('Task deleted');
      setDeleteTaskTarget(null);
      await fetchData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete task'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateProject = async (payload) => {
    setSubmitting(true);
    try {
      await projectApi.update(id, payload);
      toast.success('Project updated');
      setProjectModalOpen(false);
      await fetchData();
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update project'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProject = async () => {
    setSubmitting(true);
    try {
      await projectApi.remove(id);
      toast.success('Project deleted');
      navigate('/projects', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete project'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project workspace..." />;
  }

  if (!project) return null;

  const total = project.taskStats?.total || 0;
  const done = project.taskStats?.done || 0;
  const percent = getCompletionPercent(done, total);

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Projects
        </Link>

        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="h-3.5 w-3.5 rounded-full"
                  style={{ backgroundColor: project.color || '#3B82F6' }}
                />
                <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
                <StatusBadge status={project.status} type="project" />
              </div>
              <p className="max-w-2xl text-sm text-slate-600">
                {project.description || 'No project description provided.'}
              </p>
              <p className="text-xs text-slate-500">
                Target Due Date: <span className="font-medium text-slate-700">{formatDate(project.dueDate)}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setProjectModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Edit2 className="h-3.5 w-3.5" />
                Edit Project
              </button>
              <button
                type="button"
                onClick={() => setDeleteProjectConfirm(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingTask(null);
                  setDefaultTaskStatus('todo');
                  setTaskModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                <Plus className="h-4 w-4" />
                Add Task
              </button>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600">
              <span>
                Overall Progress ({done} of {total} tasks completed)
              </span>
              <span>{percent}%</span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${percent}%`,
                  backgroundColor: project.color || '#3B82F6',
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filter & View Switcher */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex-1">
          <TaskFilterBar
            filters={filters}
            onChange={setFilters}
            showStatusFilter={viewMode === 'list'}
          />
        </div>

        <div className="inline-flex self-start rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode('board')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'board'
                ? 'bg-brand-50 text-brand-700'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Kanban className="h-4 w-4" />
            Board
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
              viewMode === 'list'
                ? 'bg-brand-50 text-brand-700'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="h-4 w-4" />
            List
          </button>
        </div>
      </div>

      {tasks.length === 0 && !filters.search && !filters.priority && !filters.status ? (
        <EmptyState
          title="No tasks in this project yet"
          description="Add your first task to start tracking progress on the board."
          action={
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setDefaultTaskStatus('todo');
                setTaskModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              Add First Task
            </button>
          }
        />
      ) : viewMode === 'board' ? (
        <KanbanBoard
          tasks={tasks}
          onEdit={(t) => {
            setEditingTask(t);
            setTaskModalOpen(true);
          }}
          onDelete={(t) => setDeleteTaskTarget(t)}
          onStatusChange={handleStatusChange}
          onAddForStatus={(colStatus) => {
            setEditingTask(null);
            setDefaultTaskStatus(colStatus);
            setTaskModalOpen(true);
          }}
        />
      ) : (
        <TaskListTable
          tasks={tasks}
          onEdit={(t) => {
            setEditingTask(t);
            setTaskModalOpen(true);
          }}
          onDelete={(t) => setDeleteTaskTarget(t)}
          onStatusChange={handleStatusChange}
        />
      )}

      <TaskFormModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialData={editingTask}
        defaultStatus={defaultTaskStatus}
        submitting={submitting}
      />

      <ProjectFormModal
        isOpen={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSubmit={handleUpdateProject}
        initialData={project}
        submitting={submitting}
      />

      <ConfirmDialog
        isOpen={deleteProjectConfirm}
        onClose={() => setDeleteProjectConfirm(false)}
        onConfirm={handleDeleteProject}
        title="Delete Project"
        message={`Delete "${project.name}" and all of its tasks permanently?`}
        loading={submitting}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTaskTarget)}
        onClose={() => setDeleteTaskTarget(null)}
        onConfirm={handleDeleteTask}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTaskTarget?.title}"?`}
        loading={submitting}
      />
    </div>
  );
};
