const request = require('supertest');
const jwt = require('jsonwebtoken');

jest.mock('../src/config/database');
const db = require('../src/config/database');

process.env.JWT_SECRET = 'test_secret';

const app = require('../src/app');

const userId = '550e8400-e29b-41d4-a716-446655440000';
const otherId = '660e8400-e29b-41d4-a716-446655440001';
const token = jwt.sign({ id: userId, email: 'test@email.com' }, 'test_secret');

const mockTask = {
  id: '770e8400-e29b-41d4-a716-446655440002',
  user_id: userId,
  title: 'Tarefa teste',
  description: null,
  status: 'pending',
  priority: 'medium',
  due_date: null,
  created_at: new Date(),
  updated_at: new Date(),
};

beforeEach(() => jest.clearAllMocks());

describe('POST /api/tasks', () => {
  it('deve criar tarefa e retornar 201', async () => {
    db.query.mockResolvedValueOnce({ rows: [mockTask] });

    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Tarefa teste' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.title).toBe('Tarefa teste');
  });

  it('deve retornar 400 sem título', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({});

    expect(res.status).toBe(400);
  });
});

describe('GET /api/tasks', () => {
  it('deve retornar lista paginada do usuário logado', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ count: '1' }] })
      .mockResolvedValueOnce({ rows: [mockTask] });

    const res = await request(app)
      .get('/api/tasks')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.pagination).toBeDefined();
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  it('deve retornar 401 sem token', async () => {
    const res = await request(app).get('/api/tasks');
    expect(res.status).toBe(401);
  });
});

describe('GET /api/tasks/:id', () => {
  it('deve retornar a tarefa do usuário', async () => {
    db.query.mockResolvedValueOnce({ rows: [mockTask] });

    const res = await request(app)
      .get(`/api/tasks/${mockTask.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(mockTask.id);
  });

  it('deve retornar 403 para tarefa de outro usuário', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ ...mockTask, user_id: otherId }] });

    const res = await request(app)
      .get(`/api/tasks/${mockTask.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('deve retornar 404 se não encontrada', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .get(`/api/tasks/${mockTask.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});

describe('PUT /api/tasks/:id', () => {
  it('deve atualizar tarefa e retornar dados atualizados', async () => {
    const updated = { ...mockTask, title: 'Título atualizado' };
    db.query
      .mockResolvedValueOnce({ rows: [mockTask] })
      .mockResolvedValueOnce({ rows: [updated] });

    const res = await request(app)
      .put(`/api/tasks/${mockTask.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Título atualizado' });

    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('Título atualizado');
  });
});

describe('DELETE /api/tasks/:id', () => {
  it('deve deletar tarefa e retornar 204', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [mockTask] })
      .mockResolvedValueOnce({ rows: [] });

    const res = await request(app)
      .delete(`/api/tasks/${mockTask.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);
  });
});
