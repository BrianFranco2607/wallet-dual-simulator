import { Request, Response } from 'express';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import prisma from '../lib/prisma';

export class TwoFactorController {
  // Obtener estado de 2FA
  async get2FAStatus(req: Request, res: Response) {
    try {
      const userId = req.userId;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { twoFactorEnabled: true }
      });

      res.json({
        enabled: user?.twoFactorEnabled || false
      });
    } catch (error) {
      console.error('Error obteniendo estado 2FA:', error);
      res.status(500).json({ message: 'Error obteniendo estado 2FA' });
    }
  }

  // Configurar 2FA
  async setup2FA(req: Request, res: Response) {
    try {
      const userId = req.userId;
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true, twoFactorEnabled: true }
      });

      if (user?.twoFactorEnabled) {
        return res.status(400).json({ message: '2FA ya está activado' });
      }

      // Generar secreto
      const secret = speakeasy.generateSecret({
        name: `WalletApp:${user?.email}`
      });

      // Guardar secreto
      await prisma.user.update({
        where: { id: userId },
        data: { twoFactorSecret: secret.base32 }
      });

      // Generar QR
      const qrCode = await QRCode.toDataURL(secret.otpauth_url!);

      res.json({
        message: 'Escanea el código QR con Google Authenticator',
        secret: secret.base32,
        qrCode
      });
    } catch (error) {
      console.error('Error configurando 2FA:', error);
      res.status(500).json({ message: 'Error configurando 2FA' });
    }
  }

  // Verificar y activar 2FA
  async verifyAndEnable2FA(req: Request, res: Response) {
    try {
      const { token } = req.body;
      const userId = req.userId;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { twoFactorSecret: true }
      });

      if (!user?.twoFactorSecret) {
        return res.status(400).json({ message: '2FA no configurado' });
      }

      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: 'base32',
        token,
        window: 1
      });

      if (!verified) {
        return res.status(400).json({ message: 'Código inválido' });
      }

      await prisma.user.update({
        where: { id: userId },
        data: { twoFactorEnabled: true }
      });

      res.json({ message: '2FA activado exitosamente' });
    } catch (error) {
      console.error('Error verificando 2FA:', error);
      res.status(500).json({ message: 'Error verificando 2FA' });
    }
  }

  // Desactivar 2FA
  async disable2FA(req: Request, res: Response) {
    try {
      const { token } = req.body;
      const userId = req.userId;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { twoFactorSecret: true, twoFactorEnabled: true }
      });

      if (!user?.twoFactorEnabled) {
        return res.status(400).json({ message: '2FA no está activado' });
      }

      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret!,
        encoding: 'base32',
        token
      });

      if (!verified) {
        return res.status(400).json({ message: 'Código inválido' });
      }

      await prisma.user.update({
        where: { id: userId },
        data: { 
          twoFactorEnabled: false,
          twoFactorSecret: null 
        }
      });

      res.json({ message: '2FA desactivado exitosamente' });
    } catch (error) {
      console.error('Error desactivando 2FA:', error);
      res.status(500).json({ message: 'Error desactivando 2FA' });
    }
  }
}