import { Request, Response, NextFunction } from 'express';
import speakeasy from 'speakeasy';
import prisma from '../lib/prisma';

export const twoFactorMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const twoFactorToken = req.headers['x-2fa-token'] as string;
    const userId = req.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { twoFactorEnabled: true, twoFactorSecret: true }
    });

    if (!user?.twoFactorEnabled) {
      return next();
    }

    if (!twoFactorToken) {
      return res.status(401).json({ 
        message: 'Se requiere código 2FA',
        code: '2FA_REQUIRED'
      });
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret!,
      encoding: 'base32',
      token: twoFactorToken,
      window: 1
    });

    if (!verified) {
      return res.status(401).json({ message: 'Código 2FA inválido' });
    }

    next();
  } catch (error) {
    console.error('Error en middleware 2FA:', error);
    res.status(500).json({ message: 'Error verificando 2FA' });
  }
};