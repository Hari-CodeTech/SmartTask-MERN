import { useState } from 'react';
import { Plus } from 'lucide-react';
import { TASK_STATUS_OPTIONS } from '../../utils/constants';
import { TaskCard } from './TaskCard';

export const KanbanBoard = ({ tasks, onEdit, onDelete, onStatusChange, onAddForStatus }) => {
  const [dragOverStatus, setDragOverStatus] = useState(null);

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {TASK_STATUS_OPTIONS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column.value);
        const isOver = dragOverStatus === column.value;

        return (
          <div
            key={column.value}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverStatus(column.value);
            }}
            onDragLeave={() => setDragOverStatus(null)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOverStatus(null);
              const taskId = e.dataTransfer.getData('text/plain');
              const draggedTask = tasks.find((t) => t._id === taskId);
              if (draggedTask && draggedTask.status !== column.value) {
                onStatusChange(taskId, column.value);
              }
            }}
            className={`flex min-h-[280px] flex-col rounded-xl border p-3 transition ${
              isOver ? 'border-brand-400 bg-brand-50/40' : 'border-slate-200 bg-slate-100/70'
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${column.dot}`} />
                <h3 className="text-sm font-semibold text-slate-800">{column.label}</h3>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs font-medium text-slate-600 shadow-sm">
                  {columnTasks.length}
                </span>
              </div>
              {onAddForStatus && (
                <button
                  type="button"
                  onClick={() => onAddForStatus(column.value)}
                  aria-label={`Add task to ${column.label}`}
                  className="rounded-md p-1 text-slate-500 hover:bg-white hover:text-slate-800"
                >
                  <Plus className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex-1 space-y-3">
              {columnTasks.length === 0 ? (
                <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-300 text-xs text-slate-400">
                  Drop task here
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task._id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
