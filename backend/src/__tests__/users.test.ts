import request from 'supertest';
import app from '../app';
import prisma from '../lib/prisma';
import { server } from '../app';

describe('Users API', () => {
  beforeAll(async () => {
    // Limpiar base de datos antes de todos los tests
    await prisma.transaction.deleteMany();
    await prisma.wallet.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    server.close();
  });

  describe('POST /users', () => {
    it('debería crear un usuario nuevo', async () => {
      const res = await request(app)
        .post('/users')
        .send({
          email: 'test@example.com',
          password: 'test123',
          name: 'Test User'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('id');
      expect(res.body.email).toBe('test@example.com');
      expect(res.body).not.toHaveProperty('password');
    });

    it('no debería crear usuario con email duplicado', async () => {
      // Crear primer usuario
      await request(app)
        .post('/users')
        .send({
          email: 'duplicado@example.com',
          password: 'test123',
        });

      // Intentar crear segundo con mismo email
      const res = await request(app)
        .post('/users')
        .send({
          email: 'duplicado@example.com',
          password: 'test123',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe('User already exists');
    });

    it('debería validar campos requeridos', async () => {
      const res = await request(app)
        .post('/users')
        .send({
          email: 'test@example.com'
          // falta password
        });

      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /users/login', () => {
    beforeEach(async () => {
      // Crear usuario para pruebas de login
      await request(app)
        .post('/users')
        .send({
          email: 'login@example.com',
          password: 'test123',
        });
    });

    it('debería hacer login con credenciales correctas', async () => {
      const res = await request(app)
        .post('/users/login')
        .send({
          email: 'login@example.com',
          password: 'test123',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
      expect(res.body.twoFactorEnabled).toBeDefined();
    });

    it('no debería hacer login con contraseña incorrecta', async () => {
      const res = await request(app)
        .post('/users/login')
        .send({
          email: 'login@example.com',
          password: 'wrongpass',
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe('Invalid credentials');
    });

    it('no debería hacer login con email inexistente', async () => {
      const res = await request(app)
        .post('/users/login')
        .send({
          email: 'noexiste@example.com',
          password: 'test123',
        });

      expect(res.statusCode).toBe(400);
    });
  });
});