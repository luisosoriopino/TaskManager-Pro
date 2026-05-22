const Task = require('../models/Task');
const { validationResult } = require('express-validator');

// GET - Obtener todas las tareas con filtros y búsqueda
exports.getTasks = async (req, res) => {
  try {
    const { status, priority, search, sortBy = 'createdAt', order = 'desc' } = req.query;
    let filter = {};

    // Aplicar filtros
    if (status) {
      filter.status = status;
    }

    if (priority) {
      filter.priority = priority;
    }

    // Búsqueda por palabra clave
    if (search) {
      filter.$text = { $search: search };
    }

    // Determinar orden
    const sortObj = {};
    sortObj[sortBy] = order === 'desc' ? -1 : 1;

    const tasks = await Task.find(filter).sort(sortObj);

    // Calcular estadísticas
    const total = await Task.countDocuments();
    const completed = await Task.countDocuments({ status: 'completed' });
    const pending = await Task.countDocuments({ status: 'pending' });
    const overdue = await Task.countDocuments({ status: 'overdue' });

    const completionRate = total > 0 ? ((completed / total) * 100).toFixed(2) : 0;

    res.json({
      success: true,
      data: tasks,
      stats: {
        total,
        completed,
        pending,
        overdue,
        completionRate
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener tareas', 
      error: error.message 
    });
  }
};

// GET - Obtener una tarea por ID
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ 
        success: false, 
        message: 'Tarea no encontrada' 
      });
    }

    res.json({ success: true, data: task });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener la tarea', 
      error: error.message 
    });
  }
};

// POST - Crear nueva tarea
exports.createTask = async (req, res) => {
  try {
    // Validar errores
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { title, description, priority, dueDate } = req.body;

    const task = new Task({
      title,
      description,
      priority,
      dueDate: new Date(dueDate)
    });

    await task.save();

    res.status(201).json({ 
      success: true, 
      message: 'Tarea creada exitosamente',
      data: task 
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: 'Error al crear la tarea', 
      error: error.message 
    });
  }
};

// PUT - Actualizar tarea
exports.updateTask = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { title, description, status, priority, dueDate } = req.body;
    
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ 
        success: false, 
        message: 'Tarea no encontrada' 
      });
    }

    if (title) task.title = title;
    if (description) task.description = description;
    if (priority) task.priority = priority;
    if (dueDate) task.dueDate = new Date(dueDate);
    
    if (status) {
      if (status === 'completed' && task.status !== 'completed') {
        task.completedAt = new Date();
      }
      task.status = status;
    }

    await task.save();

    res.json({ 
      success: true, 
      message: 'Tarea actualizada exitosamente',
      data: task 
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: 'Error al actualizar la tarea', 
      error: error.message 
    });
  }
};

// DELETE - Eliminar tarea
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    
    if (!task) {
      return res.status(404).json({ 
        success: false, 
        message: 'Tarea no encontrada' 
      });
    }

    res.json({ 
      success: true, 
      message: 'Tarea eliminada exitosamente',
      data: task 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error al eliminar la tarea', 
      error: error.message 
    });
  }
};

// PUT - Marcar tarea como completada
exports.completeTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ 
        success: false, 
        message: 'Tarea no encontrada' 
      });
    }

    await task.markAsCompleted();

    res.json({ 
      success: true, 
      message: 'Tarea marcada como completada',
      data: task 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error al completar la tarea', 
      error: error.message 
    });
  }
};

// PUT - Marcar tarea como pendiente
exports.markAsPending = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ 
        success: false, 
        message: 'Tarea no encontrada' 
      });
    }

    await task.markAsPending();

    res.json({ 
      success: true, 
      message: 'Tarea marcada como pendiente',
      data: task 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error al marcar como pendiente', 
      error: error.message 
    });
  }
};

// GET - Obtener estadísticas
exports.getStats = async (req, res) => {
  try {
    const total = await Task.countDocuments();
    const completed = await Task.countDocuments({ status: 'completed' });
    const pending = await Task.countDocuments({ status: 'pending' });
    const overdue = await Task.countDocuments({ status: 'overdue' });

    const completionRate = total > 0 ? ((completed / total) * 100).toFixed(2) : 0;

    const priorityCounts = await Task.aggregate([
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        total,
        completed,
        pending,
        overdue,
        completionRate,
        byPriority: priorityCounts
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Error al obtener estadísticas', 
      error: error.message 
    });
  }
};
