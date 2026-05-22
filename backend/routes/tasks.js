const express = require('express');
const { body } = require('express-validator');
const taskController = require('../controllers/taskController');

const router = express.Router();

// Validaciones reutilizables
const taskValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('El título debe tener entre 3 y 100 caracteres'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('La descripción debe tener entre 5 y 500 caracteres'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('La prioridad debe ser low, medium o high'),
  body('dueDate')
    .isISO8601()
    .withMessage('La fecha debe ser válida'),
  body('status')
    .optional()
    .isIn(['pending', 'completed', 'overdue'])
    .withMessage('El estado debe ser pending, completed u overdue')
];

// Rutas CRUD
router.get('/', taskController.getTasks);
router.get('/stats', taskController.getStats);
router.get('/:id', taskController.getTaskById);
router.post('/', taskValidation, taskController.createTask);
router.put('/:id', taskValidation, taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

// Rutas especiales
router.put('/:id/complete', taskController.completeTask);
router.put('/:id/pending', taskController.markAsPending);

module.exports = router;
