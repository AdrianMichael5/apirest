const db = require('../config/database');

const Task = {
  async findAllByUser(userId, { status, priority, sort = 'created_at', order = 'desc', page = 1, limit = 10 } = {}) {
    const conditions = ['user_id = $1'];
    const params = [userId];
    let i = 2;

    if (status) { conditions.push(`status = $${i++}`); params.push(status); }
    if (priority) { conditions.push(`priority = $${i++}`); params.push(priority); }

    const allowedSort = ['created_at', 'updated_at', 'due_date', 'priority', 'title'];
    const sortCol = allowedSort.includes(sort) ? sort : 'created_at';
    const sortDir = order === 'asc' ? 'ASC' : 'DESC';

    const offset = (page - 1) * limit;

    const countRes = await db.query(
      `SELECT COUNT(*) FROM tasks WHERE ${conditions.join(' AND ')}`,
      params
    );
    const total = parseInt(countRes.rows[0].count, 10);

    const { rows } = await db.query(
      `SELECT * FROM tasks WHERE ${conditions.join(' AND ')} ORDER BY ${sortCol} ${sortDir} LIMIT $${i} OFFSET $${i + 1}`,
      [...params, limit, offset]
    );

    return { rows, total };
  },

  async findById(id) {
    const { rows } = await db.query('SELECT * FROM tasks WHERE id = $1', [id]);
    return rows[0] || null;
  },

  async create({ userId, title, description, status, priority, dueDate }) {
    const { rows } = await db.query(
      `INSERT INTO tasks (user_id, title, description, status, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [userId, title, description || null, status || 'pending', priority || 'medium', dueDate || null]
    );
    return rows[0];
  },

  async update(id, { title, description, status, priority, dueDate }) {
    const { rows } = await db.query(
      `UPDATE tasks SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        status = COALESCE($3, status),
        priority = COALESCE($4, priority),
        due_date = COALESCE($5, due_date),
        updated_at = NOW()
       WHERE id = $6 RETURNING *`,
      [title, description, status, priority, dueDate, id]
    );
    return rows[0];
  },

  async updateStatus(id, status) {
    const { rows } = await db.query(
      'UPDATE tasks SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [status, id]
    );
    return rows[0];
  },

  async delete(id) {
    await db.query('DELETE FROM tasks WHERE id = $1', [id]);
  },
};

module.exports = Task;
