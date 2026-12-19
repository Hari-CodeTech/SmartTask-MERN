import { Search } from 'lucide-react';
import { TASK_PRIORITY_OPTIONS, TASK_STATUS_OPTIONS } from '../../utils/constants';

export const TaskFilterBar = ({ filters, onChange, showStatusFilter = true }) => {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
          placeholder="Search tasks by title, description, or tag..."
          aria-label="Search tasks"
          className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {showStatusFilter && (
          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => onChange({ ...filters, status: e.target.value })}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            {TASK_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}

        <select
          aria-label="Filter by priority"
          value={filters.priority}
          onChange={(e) => onChange({ ...filters, priority: e.target.value })}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
        >
          <option value="">All Priorities</option>
          {TASK_PRIORITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort tasks"
          value={`${filters.sortBy}:${filters.order}`}
          onChange={(e) => {
            const [sortBy, order] = e.target.value.split(':');
            onChange({ ...filters, sortBy, order });
          }}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-500 focus:outline-none"
        >
          <option value="createdAt:desc">Newest First</option>
          <option value="dueDate:asc">Due Date (Earliest)</option>
          <option value="priority:desc">Priority (Highest)</option>
          <option value="title:asc">Title (A–Z)</option>
        </select>
      </div>
    </div>
  );
};
