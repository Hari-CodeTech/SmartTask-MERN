import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Clock, FolderKanban, ListTodo } from 'lucide-react';
import toast from 'react-hot-toast';
import { dashboardApi } from '../api/dashboardApi';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { PriorityBadge, StatusBadge } from '../components/common/Badge';
import { formatDate, getCompletionPercent, isTaskOverdue } from '../utils/formatters';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await dashboardApi.getSummary();
        setSummary(res.data);
      } catch (err) {
        toast.error(getApiErrorMessage(err, 'Failed to load dashboard'));
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading your workspace summary..." />;
  }

  const projects = summary?.projects || { total: 0, active: 0, completed: 0 };
  const tasks = summary?.tasks || {
    total: 0,
    byStatus: { todo: 0, in_progress: 0, in_review: 0, done: 0 },
    overdue: 0,
    dueSoon: 0,
  };

  const statCards = [
    {
      label: 'Active Projects',
      value: projects.active,
      sub: `${projects.total} total projects`,
      icon: FolderKanban,
      color: 'bg-blue-50 text-blue-600',
    },
    {
      label: 'Open Tasks',
      value: tasks.total - (tasks.byStatus?.done || 0),
      sub: `${tasks.byStatus?.in_progress || 0} in progress`,
      icon: ListTodo,
      color: 'bg-violet-50 text-violet-600',
    },
    {
      label: 'Completed Tasks',
      value: tasks.byStatus?.done || 0,
      sub: `${getCompletionPercent(tasks.byStatus?.done, tasks.total)}% completion`,
      icon: CheckCircle2,
      color: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Overdue / Due Soon',
      value: tasks.overdue,
      sub: `${tasks.dueSoon} due in 7 days`,
      icon: tasks.overdue > 0 ? AlertTriangle : Clock,
      color: tasks.overdue > 0 ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Here is an overview of your projects and upcoming work.
          </p>
        </div>
        <Link
          to="/projects"
          className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Manage Projects
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">{card.label}</span>
                <div className={`rounded-lg p-2 ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">{card.value}</p>
              <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Projects */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Projects</h2>
            <Link to="/projects" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>

          {summary?.recentProjects?.length ? (
            <div className="space-y-3">
              {summary.recentProjects.map((project) => {
                const percent = getCompletionPercent(
                  project.taskStats?.done,
                  project.taskStats?.total
                );
                return (
                  <Link
                    key={project._id}
                    to={`/projects/${project._id}`}
                    className="block rounded-lg border border-slate-100 p-3.5 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: project.color || '#3B82F6' }}
                        />
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {project.name}
                        </span>
                      </div>
                      <StatusBadge status={project.status} type="project" />
                    </div>
                    <div className="mt-2.5 flex items-center gap-3">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${percent}%`,
                            backgroundColor: project.color || '#3B82F6',
                          }}
                        />
                      </div>
                      <span className="text-xs font-medium text-slate-500">{percent}%</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">
              No projects yet. Create one to start tracking tasks!
            </p>
          )}
        </section>

        {/* Recent Tasks */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Tasks</h2>
            <Link to="/tasks" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              View all
            </Link>
          </div>

          {summary?.recentTasks?.length ? (
            <div className="divide-y divide-slate-100">
              {summary.recentTasks.map((task) => {
                const overdue = isTaskOverdue(task);
                return (
                  <div key={task._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">{task.title}</p>
                      <p className={`mt-0.5 text-xs ${overdue ? 'text-rose-600 font-medium' : 'text-slate-500'}`}>
                        {task.project?.name || 'Project'} • {formatDate(task.dueDate)}
                        {overdue && ' (Overdue)'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-slate-500">
              No tasks found yet. Open a project to add your first task.
            </p>
          )}
        </section>
      </div>
    </div>
  );
};
