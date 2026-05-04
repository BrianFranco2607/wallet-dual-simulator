import request from 'supertest';
import app, { server } from '../app';
import prisma from '../lib/prisma';

describe('Wallets API', () => {
  let token: string;
  let userId: number;

  beforeAll(async () => {
    // Limpiar base de datos antes de todos los tests
    await prisma.transaction.deleteMany();
    await prisma.wallet.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    server.close(); // Cerrar servidor después de tests
  });

  beforeEach(async () => {
    // Crear usuario para cada test
    const userRes = await request(app)
      .post('/users')
      .send({
        email: 'wallet@example.com',
        password: 'test123',
      });

    const loginRes = await request(app)
      .post('/users/login')
      .send({
        email: 'wallet@example.com',
        password: 'test123',
      });

    token = loginRes.body.token;
    userId = userRes.body.id;
  });

  afterEach(async () => {
    // Limpiar después de cada test
    await prisma.wallet.deleteMany({
      where: { userId }
    });
    await prisma.user.deleteMany({
      where: { id: userId }
    });
  });

  describe('POST /wallets', () => {
    it('debería crear una wallet', async () => {
      const res = await request(app)
        .post('/wallets')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Mi BTC',
          type: 'CRYPTO',
          currency: 'BTC'
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.wallet).toHaveProperty('id');
      expect(res.body.wallet.name).toBe('Mi BTC');
      expect(res.body.wallet.userId).toBe(userId);
    });

    it('no debería crear wallet sin autenticación', async () => {
      const res = await request(app)
        .post('/wallets')
        .send({
          name: 'Mi BTC',
          type: 'CRYPTO',
          currency: 'BTC'
        });

      expect(res.statusCode).toBe(401);
    });

    it('debería respetar límite de 10 wallets', async () => {
      // Crear 10 wallets
      for (let i = 0; i < 10; i++) {
        const res = await request(app)
          .post('/wallets')
          .set('Authorization', `Bearer ${token}`)
          .send({
            name: `Wallet ${i}`,
            type: 'FIAT',
            currency: 'USD'
          });
        expect(res.statusCode).toBe(200);
      }

      // Intentar crear la 11va
      const res = await request(app)
        .post('/wallets')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Wallet 11',
          type: 'FIAT',
          currency: 'USD'
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.code).toBe('MAX_WALLETS_REACHED');
    });
  });

  describe('GET /wallets', () => {
    it('debería listar wallets del usuario', async () => {
      // Crear algunas wallets
      await request(app)
        .post('/wallets')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Wallet 1', type: 'FIAT', currency: 'USD' });

      await request(app)
        .post('/wallets')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Wallet 2', type: 'CRYPTO', currency: 'BTC' });

      const res = await request(app)
        .get('/wallets')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.wallets).toHaveLength(2);
      expect(res.body.walletCount).toBe(2);
      expect(res.body.maxAllowed).toBe(10);
    });
  });
});