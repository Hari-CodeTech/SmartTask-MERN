export const PROJECT_STATUS_META = {
  active: { label: 'Active', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  on_hold: { label: 'On Hold', classes: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
  completed: { label: 'Completed', classes: 'bg-blue-50 text-blue-700 ring-blue-600/20' },
  archived: { label: 'Archived', classes: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
};

export const TASK_STATUS_OPTIONS = [
  { value: 'todo', label: 'To Do', classes: 'bg-slate-100 text-slate-700 ring-slate-500/20', dot: 'bg-slate-400' },
  { value: 'in_progress', label: 'In Progress', classes: 'bg-blue-50 text-blue-700 ring-blue-600/20', dot: 'bg-blue-500' },
  { value: 'in_review', label: 'In Review', classes: 'bg-violet-50 text-violet-700 ring-violet-600/20', dot: 'bg-violet-500' },
  { value: 'done', label: 'Done', classes: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', dot: 'bg-emerald-500' },
];

export const TASK_STATUS_META = Object.fromEntries(
  TASK_STATUS_OPTIONS.map((item) => [item.value, item])
);

export const TASK_PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low', classes: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
  { value: 'medium', label: 'Medium', classes: 'bg-sky-50 text-sky-700 ring-sky-600/20' },
  { value: 'high', label: 'High', classes: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
  { value: 'urgent', label: 'Urgent', classes: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
];

export const TASK_PRIORITY_META = Object.fromEntries(
  TASK_PRIORITY_OPTIONS.map((item) => [item.value, item])
);

export const PROJECT_COLORS = [
  '#3B82F6',
  '#10B981',
  '#8B5CF6',
  '#F59E0B',
  '#EF4444',
  '#EC4899',
  '#06B6D4',
  '#64748B',
];
