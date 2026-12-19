const express = require('express');
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  listTasksSchema,
  createPersonalTaskSchema,
  taskIdParamSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} = require('../validators/taskValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', validate(listTasksSchema), taskController.listTasks);

router.post('/', validate(createPersonalTaskSchema), taskController.createPersonalTask);

router
  .route('/:id')
  .get(validate(taskIdParamSchema), taskController.getTaskById)
  .patch(validate(updateTaskSchema), taskController.updateTask)
  .delete(validate(taskIdParamSchema), taskController.deleteTask);

router.patch('/:id/status', validate(updateTaskStatusSchema), taskController.updateTaskStatus);

module.exports = router;
