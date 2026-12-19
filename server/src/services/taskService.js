const mongoose = require('mongoose');
const { Project } = require('../models/Project');
const { Task } = require('../models/Task');
const AppError = require('../utils/AppError');
const { escapeRegex } = require('../utils/regex');
const { assertProjectAccess } = require('./projectService');

const listTasks = async (
  userId,
  { projectId, status, priority, search, overdue, sortBy = 'createdAt', order = 'desc', page = 1, limit = 50 }
) => {
  const filter = { createdBy: new mongoose.Types.ObjectId(userId) };

  if (projectId) {
    await assertProjectAccess(projectId, userId);
    filter.project = new mongoose.Types.ObjectId(projectId);
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  if (overdue === 'true') {
    filter.dueDate = { $ne: null, $lt: new Date() };
    if (!status) {
      filter.status = { $ne: 'done' };
    }
  }

  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { tags: regex }];
  }

  const skip = (page - 1) * limit;
  const sortDirection = order === 'asc' ? 1 : -1;

  if (sortBy === 'priority') {
    const [tasks, total] = await Promise.all([
      Task.aggregate([
        { $match: filter },
        {
          $addFields: {
            priorityRank: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'urgent'] }, then: 4 },
                  { case: { $eq: ['$priority', 'high'] }, then: 3 },
                  { case: { $eq: ['$priority', 'medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'low'] }, then: 1 },
                ],
                default: 0,
              },
            },
          },
        },
        { $sort: { priorityRank: sortDirection, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: 'projects',
            localField: 'project',
            foreignField: '_id',
            as: 'projectDoc',
          },
        },
        {
          $addFields: {
            project: {
              $let: {
                vars: { p: { $arrayElemAt: ['$projectDoc', 0] } },
                in: { _id: '$$p._id', name: '$$p.name', color: '$$p.color' },
              },
            },
          },
        },
        { $project: { priorityRank: 0, projectDoc: 0, __v: 0 } },
      ]),
      Task.countDocuments(filter),
    ]);

    return {
      data: tasks,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate('project', 'name color')
      .sort({ [sortBy]: sortDirection, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Task.countDocuments(filter),
  ]);

  return {
    data: tasks,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

const createTask = async (userId, projectId, payload) => {
  if (projectId) {
    await assertProjectAccess(projectId, userId);
  }

  const completedAt = payload.status === 'done' ? new Date() : null;

  const task = await Task.create({
    ...payload,
    project: projectId || null,
    createdBy: userId,
    assignee: userId,
    completedAt,
  });

  await task.populate('project', 'name color');
  return task.toJSON();
};

const assertTaskAccess = async (taskId, userId) => {
  const task = await Task.findOne({ _id: taskId, createdBy: userId });
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  if (task.project) {
    await assertProjectAccess(task.project, userId);
  }
  return task;
};

const getTaskById = async (taskId, userId) => {
  const task = await assertTaskAccess(taskId, userId);
  await task.populate('project', 'name color');
  return task.toJSON();
};

const updateTask = async (taskId, userId, updates) => {
  const task = await assertTaskAccess(taskId, userId);

  if (updates.status !== undefined && updates.status !== task.status) {
    task.completedAt = updates.status === 'done' ? new Date() : null;
  }

  Object.assign(task, updates);
  await task.save();
  await task.populate('project', 'name color');
  return task.toJSON();
};

const deleteTask = async (taskId, userId) => {
  const task = await assertTaskAccess(taskId, userId);
  await task.deleteOne();
  return { deletedId: task._id.toString() };
};

module.exports = {
  listTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
};
