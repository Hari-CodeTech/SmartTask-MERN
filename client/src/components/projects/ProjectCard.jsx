import { Link } from 'react-router-dom';
import { Calendar, Edit2, Trash2 } from 'lucide-react';
import { StatusBadge } from '../common/Badge';
import { formatDate, getCompletionPercent } from '../../utils/formatters';

export const ProjectCard = ({ project, onEdit, onDelete }) => {
  const total = project.taskStats?.total || 0;
  const done = project.taskStats?.done || 0;
  const percent = getCompletionPercent(done, total);

  return (
    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300 hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: project.color || '#3B82F6' }}
            />
            <Link
              to={`/projects/${project._id}`}
              className="truncate text-base font-semibold text-slate-900 hover:text-brand-600"
            >
              {project.name}
            </Link>
          </div>
          <StatusBadge status={project.status} type="project" />
        </div>

        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
          {project.description || 'No description provided.'}
        </p>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600">
          <span>
            {done} of {total} tasks done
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

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(project.dueDate)}
          </span>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(project)}
              aria-label={`Edit ${project.name}`}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <Edit2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(project)}
              aria-label={`Delete ${project.name}`}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
