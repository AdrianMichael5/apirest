const request = require('supertest');

process.env.JWT_SECRET = 'test_secret';

// Mock do banco de dados antes de qualquer import
jest.mock('../src/config/database');
const db = require('../src/config/database');

const app = require('../src/app');

const mockUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Test User',
  email: 'test@email.com',
  password_hash: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
  created_at: new Date(),
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe('POST /api/auth/register', () => {
  it('deve criar usuário e retornar token (201)', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [] }) // findByEmail → não existe
      .mockResolvedValueOnce({ rows: [{ id: mockUser.id, name: mockUser.name, email: mockUser.email, created_at: mockUser.created_at }] }); // create

    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@email.com',
      password: 'senha123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
  });

  it('deve retornar 409 se email já cadastrado', async () => {
    db.query.mockResolvedValueOnce({ rows: [mockUser] });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Test User',
      email: 'test@email.com',
      password: 'senha123',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('deve retornar 400 com dados inválidos', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: '',
      email: 'nao-é-email',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.details).toBeDefined();
  });
});

describe('POST /api/auth/login', () => {
  it('deve retornar token com credenciais corretas (200)', async () => {
    db.query.mockResolvedValueOnce({ rows: [mockUser] });

    const res = await request(app).post('/api/auth/login').send({
      email: 'test@email.com',
      password: 'password',
    });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
  });

  it('deve retornar 401 com senha errada', async () => {
    db.query.mockResolvedValueOnce({ rows: [mockUser] });

    const res = await request(app).post('/api/auth/login').send({
      email: 'test@email.com',
      password: 'errada',
    });

    expect(res.status).toBe(401);
  });

  it('deve retornar 401 se usuário não existe', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });

    const res = await request(app).post('/api/auth/login').send({
      email: 'naoexiste@email.com',
      password: 'senha123',
    });

    expect(res.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('deve retornar 401 sem token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
