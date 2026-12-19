const mongoose = require('mongoose');
const { Project } = require('../models/Project');
const { Task } = require('../models/Task');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/regex');

const buildOwnershipFilter = (userId) => ({
  $or: [{ owner: userId }, { members: userId }],
});

/**
 * Verify a project exists and belongs to (or is shared with) the user.
 */
const assertProjectAccess = async (projectId, userId) => {
  const project = await Project.findOne({
    _id: projectId,
    ...buildOwnershipFilter(userId),
  });

  if (!project) {
    throw new AppError('Project not found', 404);
  }
  return project;
};

const listProjects = async (userId, { status, search, page = 1, limit = 20 }) => {
  const filter = { ...buildOwnershipFilter(userId) };

  if (status) {
    filter.status = status;
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$and = [
      {
        $or: [{ name: regex }, { description: regex }],
      },
    ];
  }

  const skip = (page - 1) * limit;

  const [projects, total] = await Promise.all([
    Project.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(limit).lean(),
    Project.countDocuments(filter),
  ]);

  const projectIds = projects.map((p) => p._id);

  // Aggregate task totals & done counts per project in one query
  const statsRows = projectIds.length
    ? await Task.aggregate([
      { $match: { createdBy: userId, project: { $in: projectIds } } },
        {
          $group: {
            _id: '$project',
            total: { $sum: 1 },
            done: {
              $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] },
            },
          },
        },
      ])
    : [];

  const statsMap = new Map(statsRows.map((row) => [row._id.toString(), { total: row.total, done: row.done }]));

  const data = projects.map((project) => {
    const taskStats = statsMap.get(project._id.toString()) || { total: 0, done: 0 };
    return {
      ...project,
      taskStats,
    };
  });

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const createProject = async (userId, payload) => {
  const project = await Project.create({
    ...payload,
    owner: userId,
  });

  return {
    ...project.toJSON(),
    taskStats: { total: 0, done: 0 },
  };
};

const getProjectById = async (projectId, userId) => {
  const project = await assertProjectAccess(projectId, userId);

  const breakdown = await Task.aggregate([
    { $match: { createdBy: userId, project: new mongoose.Types.ObjectId(project._id) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const statusCounts = { todo: 0, in_progress: 0, in_review: 0, done: 0 };
  let total = 0;
  for (const row of breakdown) {
    statusCounts[row._id] = row.count;
    total += row.count;
  }

  return {
    ...project.toJSON(),
    taskStats: {
      total,
      done: statusCounts.done,
      byStatus: statusCounts,
    },
  };
};

const updateProject = async (projectId, userId, updates) => {
  const project = await Project.findOne({ _id: projectId, owner: userId });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  Object.assign(project, updates);
  await project.save();
  return getProjectById(project._id, userId);
};

const deleteProject = async (projectId, userId) => {
  const project = await Project.findOneAndDelete({ _id: projectId, owner: userId });
  if (!project) {
    throw new AppError('Project not found', 404);
  }

  // Cascade delete all tasks belonging to this project
  await Task.deleteMany({ project: project._id });
  return { deletedId: project._id.toString() };
};

module.exports = {
  assertProjectAccess,
  listProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
};
