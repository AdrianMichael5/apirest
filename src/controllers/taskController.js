const Task = require('../models/Task');

exports.list = async (req, res) => {
  try {
    const { status, priority, sort, order, page = 1, limit = 10 } = req.query;
    const { rows, total } = await Task.findAllByUser(req.user.id, {
      status, priority, sort, order,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });

    const totalPages = Math.ceil(total / limit);
    return res.json({
      success: true,
      data: rows,
      pagination: { page: parseInt(page, 10), limit: parseInt(limit, 10), total, totalPages },
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

exports.getById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Tarefa não encontrada' });
    if (task.user_id !== req.user.id) return res.status(403).json({ success: false, error: 'Acesso negado' });
    return res.json({ success: true, data: task });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

exports.create = async (req, res) => {
  try {
    const { title, description, status, priority, due_date } = req.body;
    const task = await Task.create({
      userId: req.user.id,
      title, description, status, priority, dueDate: due_date,
    });
    return res.status(201).json({ success: true, data: task });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

exports.update = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Tarefa não encontrada' });
    if (task.user_id !== req.user.id) return res.status(403).json({ success: false, error: 'Acesso negado' });

    const { title, description, status, priority, due_date } = req.body;
    const updated = await Task.update(req.params.id, { title, description, status, priority, dueDate: due_date });
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Tarefa não encontrada' });
    if (task.user_id !== req.user.id) return res.status(403).json({ success: false, error: 'Acesso negado' });

    const { status } = req.body;
    const updated = await Task.updateStatus(req.params.id, status);
    return res.json({ success: true, data: updated });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};

exports.remove = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ success: false, error: 'Tarefa não encontrada' });
    if (task.user_id !== req.user.id) return res.status(403).json({ success: false, error: 'Acesso negado' });

    await Task.delete(req.params.id);
    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Erro interno do servidor' });
  }
};
