const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'El título es obligatorio'],
    minlength: [3, 'El título debe tener al menos 3 caracteres'],
    maxlength: [100, 'El título no puede exceder 100 caracteres'],
    trim: true
  },
  description: {
    type: String,
    minlength: [5, 'La descripción debe tener al menos 5 caracteres'],
    maxlength: [500, 'La descripción no puede exceder 500 caracteres'],
    trim: true,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'overdue'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  dueDate: {
    type: Date,
    required: [true, 'La fecha de vencimiento es obligatoria'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'La fecha de vencimiento debe ser en el futuro'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Índices para búsqueda rápida
taskSchema.index({ title: 'text', description: 'text' });
taskSchema.index({ status: 1 });
taskSchema.index({ priority: 1 });
taskSchema.index({ dueDate: 1 });

// Virtual para calcular días restantes
taskSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const due = new Date(this.dueDate);
  const diff = due - now;
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  return days;
});

// Método para marcar como completada
taskSchema.methods.markAsCompleted = function() {
  this.status = 'completed';
  this.completedAt = new Date();
  return this.save();
};

// Método para marcar como pendiente
taskSchema.methods.markAsPending = function() {
  this.status = 'pending';
  this.completedAt = null;
  return this.save();
};

module.exports = mongoose.model('Task', taskSchema);
