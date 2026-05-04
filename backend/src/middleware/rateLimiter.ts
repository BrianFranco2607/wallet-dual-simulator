import rateLimit from 'express-rate-limit';

// Limitador general - MUY AUMENTADO PARA MÓVIL
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 2000, // Aumentado de 500 a 2000 peticiones
  message: {
    message: 'Demasiadas peticiones, por favor intenta más tarde'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Limitador para auth - AUMENTADO
export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 100, // Aumentado de 20 a 100 intentos
  message: {
    message: 'Demasiados intentos de autenticación, intenta más tarde'
  },
  skipSuccessfulRequests: true,
});

// Limitador para operaciones sensibles - AUMENTADO
export const transactionLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 500, // Aumentado de 200 a 500 transacciones
  message: {
    message: 'Has alcanzado el límite de transacciones por hora'
  },
});

// Limitador para creación de wallets - AUMENTADO
export const walletCreationLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 horas
  max: 50, // Aumentado de 20 a 50 wallets por día
  message: {
    message: 'Has alcanzado el límite de creación de wallets por día'
  },
});

// Limitador para peticiones de precios - AUMENTADO
export const priceLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minuto
  max: 500, // Aumentado de 200 a 500 peticiones por minuto
  message: {
    message: 'Demasiadas peticiones de precios, espera un momento'
  },
});