const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');
const taskService = require('../services/taskService');

const listTasks = asyncHandler(async (req, res) => {
  const result = await taskService.listTasks(req.user._id, req.query);
  return sendSuccess(res, {
    statusCode: 200,
    data: result.data,
    meta: result.meta,
  });
});

const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, req.params.projectId, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Task created successfully',
    data: task,
  });
});

const createPersonalTask = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user._id, null, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Task created successfully',
    data: task,
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await taskService.getTaskById(req.params.id, req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    data: task,
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user._id, req.body);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Task updated successfully',
    data: task,
  });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.params.id, req.user._id, { status: req.body.status });
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Task status updated',
    data: task,
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const result = await taskService.deleteTask(req.params.id, req.user._id);
  return sendSuccess(res, {
    statusCode: 200,
    message: 'Task deleted successfully',
    data: result,
  });
});

module.exports = {
  listTasks,
  createTask,
  createPersonalTask,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
