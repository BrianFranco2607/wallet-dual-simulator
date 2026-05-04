import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export class FiatController {
  async deposit(req: Request, res: Response) {
    try {
      const { walletId, amount, currency } = req.body;
      const userId = req.userId;

      const wallet = await prisma.wallet.findFirst({
        where: { 
          id: walletId, 
          userId,
          type: 'FIAT',
          currency
        }
      });

      if (!wallet) {
        return res.status(404).json({ message: 'Wallet no encontrada' });
      }

      const [transaction, updatedWallet] = await prisma.$transaction([
        prisma.transaction.create({
          data: {
            type: 'DEPOSIT',
            amount,
            currency,
            status: 'COMPLETED',
            description: `Depósito de ${amount} ${currency}`,
            walletId
          }
        }),
        prisma.wallet.update({
          where: { id: walletId },
          data: { balance: { increment: amount } }
        })
      ]);

      res.json({
        message: 'Depósito exitoso',
        transaction,
        newBalance: updatedWallet.balance
      });
    } catch (error) {
      console.error('Error en depósito:', error);
      res.status(500).json({ message: 'Error procesando depósito' });
    }
  }

  async withdraw(req: Request, res: Response) {
    try {
      const { walletId, amount, currency } = req.body;
      const userId = req.userId;

      const wallet = await prisma.wallet.findFirst({
        where: { id: walletId, userId, type: 'FIAT', currency }
      });

      if (!wallet) {
        return res.status(404).json({ message: 'Wallet no encontrada' });
      }

      if (wallet.balance < amount) {
        return res.status(400).json({ message: 'Saldo insuficiente' });
      }

      const [transaction, updatedWallet] = await prisma.$transaction([
        prisma.transaction.create({
          data: {
            type: 'WITHDRAWAL',
            amount,
            currency,
            status: 'COMPLETED',
            description: `Retiro de ${amount} ${currency}`,
            walletId
          }
        }),
        prisma.wallet.update({
          where: { id: walletId },
          data: { balance: { decrement: amount } }
        })
      ]);

      res.json({
        message: 'Retiro exitoso',
        transaction,
        newBalance: updatedWallet.balance
      });
    } catch (error) {
      console.error('Error en retiro:', error);
      res.status(500).json({ message: 'Error procesando retiro' });
    }
  }
}