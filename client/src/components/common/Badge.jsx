import { PROJECT_STATUS_META, TASK_PRIORITY_META, TASK_STATUS_META } from '../../utils/constants';

export const StatusBadge = ({ status, type = 'task' }) => {
  const map = type === 'project' ? PROJECT_STATUS_META : TASK_STATUS_META;
  const meta = map[status] || { label: status, classes: 'bg-slate-100 text-slate-700 ring-slate-500/20' };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.classes}`}
    >
      {meta.dot && <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />}
      {meta.label}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const meta = TASK_PRIORITY_META[priority] || {
    label: priority,
    classes: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.classes}`}
    >
      {meta.label}
    </span>
  );
};
