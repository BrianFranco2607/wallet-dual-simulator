import "dotenv/config";
import express from "express";
import cors from "cors";
import http from 'http';
import { Server } from 'socket.io';
import swaggerUi from 'swagger-ui-express';
import { specs } from './config/swagger';

// Importar rutas existentes
import usersRouter from "./routes/users";
import walletRoutes from "./routes/wallets";
import fiatRoutes from "./routes/fiat";
import cryptoRoutes from "./routes/crypto";
import transactionRoutes from './routes/transactions';
import twoFactorRoutes from './routes/twoFactor';

// Importar NUEVAS rutas
import contractRoutes from './routes/contracts';
import invitationRoutes from './routes/invitations';
import paymentMethodsRoutes from './routes/payment-methods';

// Importar servicios y middlewares
import { priceSimulator } from "./services/priceSimulator";
import { 
  generalLimiter, 
  authLimiter, 
  transactionLimiter, 
  walletCreationLimiter,
  priceLimiter 
} from './middleware/rateLimiter';
import { socketAuthMiddleware, AuthenticatedSocket } from './middleware/socketAuth';
import prisma from './lib/prisma';

const app = express();
const PORT = 3000;

// Middleware globales
app.use(cors());
app.use(express.json());

// Rate limiting global
app.use(generalLimiter);

// Documentación Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'SUPERWALLET API Docs'
}));

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ 
    message: "Backend funcionando 🚀 - Plataforma Freelance LATAM",
    version: "1.0.0",
    features: ["FIAT Wallet", "Crypto Wallet", "Contratos", "Invitaciones", "Pagos locales", "2FA", "WebSockets"]
  });
});

// Aplicar rate limiting por rutas
app.use('/users', authLimiter, usersRouter);
app.use('/wallets', walletCreationLimiter, walletRoutes);
app.use('/crypto/prices', priceLimiter);
app.use('/crypto', transactionLimiter, cryptoRoutes);
app.use('/fiat', transactionLimiter, fiatRoutes);
app.use('/transactions', transactionLimiter, transactionRoutes);
app.use('/2fa', twoFactorRoutes);

// NUEVAS RUTAS
app.use('/contracts', transactionLimiter, contractRoutes);
app.use('/invitations', authLimiter, invitationRoutes);
app.use('/payment-methods', transactionLimiter, paymentMethodsRoutes);

// Iniciar simulador de precios
priceSimulator.startSimulation(5000);

// ============================================
// WEBSOCKETS
// ============================================
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

io.use(socketAuthMiddleware);

const connectedUsers = new Map();

io.on('connection', (socket: AuthenticatedSocket) => {
  const userId = socket.userId;
  console.log(`🔌 Cliente ${userId} conectado a WebSockets`);

  connectedUsers.set(userId, socket.id);
  socket.join(`user-${userId}`);

  socket.emit('prices', priceSimulator.getAllPrices());

  const priceInterval = setInterval(() => {
    socket.emit('prices-update', priceSimulator.getAllPrices());
  }, 5000);

  socket.on('request-prices', () => {
    socket.emit('prices', priceSimulator.getAllPrices());
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Cliente ${userId} desconectado`);
    connectedUsers.delete(userId);
    clearInterval(priceInterval);
  });
});

export const emitToWallet = (walletId: number, event: string, data: any) => {
  io.to(`wallet-${walletId}`).emit(event, data);
};

export const emitToUser = (userId: number, event: string, data: any) => {
  io.to(`user-${userId}`).emit(event, data);
};

// ============================================
// INICIAR SERVIDOR
// ============================================
if (process.env.NODE_ENV !== 'test') {
  server.listen(PORT, () => {
    console.log(`🚀 Servidor HTTP corriendo en http://localhost:${PORT}`);
    console.log(`📚 Documentación Swagger: http://localhost:${PORT}/api-docs`);
    console.log(`🔌 WebSocket server activo`);
    console.log(`🛡️ Rate limiting activado:`);
    console.log(`   - General: 500 peticiones/15min`);
    console.log(`   - Auth: 20 intentos/hora`);
    console.log(`   - Transacciones: 200/hora`);
    console.log(`   - Precios: 200/minuto`);
    console.log(`📱 WebSocket actualiza precios cada 5 segundos`);
    console.log(`✅ Nuevos módulos: Contratos, Invitaciones, Métodos de pago LATAM`);
  });
}

process.on('SIGINT', () => {
  console.log('🛑 Deteniendo servidor...');
  priceSimulator.stopSimulation();
  server.close(() => {
    console.log('👋 Servidor detenido');
    process.exit(0);
  });
});

export default app;
export { server, io };