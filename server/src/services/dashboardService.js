const { Project } = require('../models/Project');
const { Task } = require('../models/Task');

const getDashboardSummary = async (userId) => {
  const projects = await Project.find({
    $or: [{ owner: userId }, { members: userId }],
  })
    .select('_id name status color dueDate updatedAt')
    .sort({ updatedAt: -1 })
    .lean();

  const projectIds = projects.map((p) => p._id);

  const projectCounts = {
    total: projects.length,
    active: projects.filter((p) => p.status === 'active').length,
    completed: projects.filter((p) => p.status === 'completed').length,
  };

  const now = new Date();
  const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [statusRows, priorityRows, overdueCount, dueSoonCount, recentTasks, projectTaskStats] = await Promise.all([
    Task.aggregate([
      { $match: { createdBy: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Task.aggregate([
      { $match: { createdBy: userId } },
      { $group: { _id: '$priority', count: { $sum: 1 } } },
    ]),
    Task.countDocuments({
      createdBy: userId,
      status: { $ne: 'done' },
      dueDate: { $ne: null, $lt: now },
    }),
    Task.countDocuments({
      createdBy: userId,
      status: { $ne: 'done' },
      dueDate: { $gte: now, $lte: sevenDaysLater },
    }),
    Task.find({ createdBy: userId })
      .populate('project', 'name color')
      .sort({ updatedAt: -1 })
      .limit(6)
      .lean(),
    Task.aggregate([
      { $match: { createdBy: userId, project: { $in: projectIds.slice(0, 4) } } },
      {
        $group: {
          _id: '$project',
          total: { $sum: 1 },
          done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
        },
      },
    ]),
  ]);

  const byStatus = { todo: 0, in_progress: 0, in_review: 0, done: 0 };
  let totalTasks = 0;
  for (const row of statusRows) {
    byStatus[row._id] = row.count;
    totalTasks += row.count;
  }

  const byPriority = { low: 0, medium: 0, high: 0, urgent: 0 };
  for (const row of priorityRows) {
    byPriority[row._id] = row.count;
  }

  const statsMap = new Map(projectTaskStats.map((s) => [s._id.toString(), { total: s.total, done: s.done }]));
  const recentProjects = projects.slice(0, 4).map((p) => ({
    ...p,
    taskStats: statsMap.get(p._id.toString()) || { total: 0, done: 0 },
  }));

  return {
    projects: projectCounts,
    tasks: {
      total: totalTasks,
      byStatus,
      byPriority,
      overdue: overdueCount,
      dueSoon: dueSoonCount,
    },
    recentTasks,
    recentProjects,
  };
};

module.exports = { getDashboardSummary };
