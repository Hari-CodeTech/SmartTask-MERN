const express = require('express');
const projectController = require('../controllers/projectController');
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  createProjectSchema,
  updateProjectSchema,
  projectIdParamSchema,
  listProjectsSchema,
} = require('../validators/projectValidator');
const { createTaskSchema } = require('../validators/taskValidator');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .get(validate(listProjectsSchema), projectController.listProjects)
  .post(validate(createProjectSchema), projectController.createProject);

router
  .route('/:id')
  .get(validate(projectIdParamSchema), projectController.getProjectById)
  .patch(validate(updateProjectSchema), projectController.updateProject)
  .delete(validate(projectIdParamSchema), projectController.deleteProject);

// Nested route for creating a task inside a project
router.post('/:projectId/tasks', validate(createTaskSchema), taskController.createTask);

module.exports = router;
