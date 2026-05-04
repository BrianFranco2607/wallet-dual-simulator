import request from 'supertest';
import app from '../app';

describe('App básico', () => {
  it('debería responder en la ruta raíz', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('message');
    expect(res.body.version).toBe('1.0.0');
  });

  it('debería tener documentación Swagger', async () => {
    const res = await request(app).get('/api-docs/');
    expect(res.statusCode).toBe(200);
  });
});