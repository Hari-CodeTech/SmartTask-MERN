import { Calendar, Edit2, Trash2 } from 'lucide-react';
import { PriorityBadge } from '../common/Badge';
import { TASK_STATUS_OPTIONS } from '../../utils/constants';
import { formatDate, isTaskOverdue } from '../../utils/formatters';

export const TaskCard = ({ task, onEdit, onDelete, onStatusChange, showProject = false }) => {
  const overdue = isTaskOverdue(task);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task._id);
      }}
      className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow"
    >
      <div className="flex items-start justify-between gap-2">
        <PriorityBadge priority={task.priority} />
        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit ${task.title}`}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete ${task.title}`}
            className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <h4 className="mt-2.5 text-sm font-semibold text-slate-900">{task.title}</h4>

      {task.description && (
        <p className="mt-1 line-clamp-2 text-xs text-slate-500">{task.description}</p>
      )}

      {showProject && task.project?.name && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: task.project.color || '#3B82F6' }}
          />
          <span className="truncate">{task.project.name}</span>
        </div>
      )}

      {task.tags?.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {task.tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span
          className={`inline-flex items-center gap-1 text-xs font-medium ${
            overdue ? 'text-rose-600' : 'text-slate-500'
          }`}
        >
          <Calendar className="h-3.5 w-3.5" />
          {task.dueDate ? formatDate(task.dueDate) : 'No due date'}
          {overdue && ' (Overdue)'}
        </span>

        {onStatusChange && (
          <select
            aria-label={`Change status for ${task.title}`}
            value={task.status}
            onChange={(e) => onStatusChange(task._id, e.target.value)}
            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            {TASK_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
};
