export const formatDate = (dateValue) => {
  if (!dateValue) return 'No due date';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 'Invalid date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const toDateInputValue = (dateValue) => {
  if (!dateValue) return '';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

export const isTaskOverdue = (task) => {
  if (!task?.dueDate || task?.status === 'done') return false;
  return new Date(task.dueDate).getTime() < Date.now();
};

export const getCompletionPercent = (done = 0, total = 0) => {
  if (!total) return 0;
  return Math.round((done / total) * 100);
};
