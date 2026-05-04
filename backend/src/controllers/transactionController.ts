import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export class TransactionController {
  // Obtener todas las transacciones del usuario
  async getUserTransactions(req: Request, res: Response) {
    try {
      const userId = req.userId;

      // Obtener todas las wallets del usuario
      const userWallets = await prisma.wallet.findMany({
        where: { userId },
        select: { id: true }
      });

      const walletIds = userWallets.map(w => w.id);

      // Buscar transacciones de esas wallets
      const transactions = await prisma.transaction.findMany({
        where: {
          OR: [
            { walletId: { in: walletIds } },
            { toWalletId: { in: walletIds } }
          ]
        },
        include: {
          wallet: {
            select: {
              name: true,
              currency: true,
              type: true
            }
          },
          toWallet: {
            select: {
              name: true,
              currency: true,
              type: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      res.json(transactions);
    } catch (error) {
      console.error('Error obteniendo transacciones:', error);
      res.status(500).json({ message: 'Error obteniendo transacciones' });
    }
  }

  // Obtener una transacción específica
  async getTransactionById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = req.userId;

      const transaction = await prisma.transaction.findFirst({
        where: { 
          id: parseInt(id),
          OR: [
            { wallet: { userId } },
            { toWallet: { userId } }
          ]
        },
        include: {
          wallet: {
            select: {
              name: true,
              currency: true,
              type: true,
              user: { select: { email: true, name: true } }
            }
          },
          toWallet: {
            select: {
              name: true,
              currency: true,
              type: true,
              user: { select: { email: true, name: true } }
            }
          }
        }
      });

      if (!transaction) {
        return res.status(404).json({ message: 'Transacción no encontrada' });
      }

      res.json(transaction);
    } catch (error) {
      console.error('Error obteniendo transacción:', error);
      res.status(500).json({ message: 'Error obteniendo transacción' });
    }
  }

  // Obtener resumen de transacciones
  async getTransactionSummary(req: Request, res: Response) {
    try {
      const userId = req.userId;

      const userWallets = await prisma.wallet.findMany({
        where: { userId },
        select: { id: true }
      });

      const walletIds = userWallets.map(w => w.id);

      const summary = await prisma.transaction.groupBy({
        by: ['type', 'currency'],
        where: {
          OR: [
            { walletId: { in: walletIds } },
            { toWalletId: { in: walletIds } }
          ]
        },
        _count: true,
        _sum: {
          amount: true
        }
      });

      res.json(summary);
    } catch (error) {
      console.error('Error obteniendo resumen:', error);
      res.status(500).json({ message: 'Error obteniendo resumen' });
    }
  }

  // ============================================
  // NUEVO MÉTODO: Transferir fondos a otro usuario
  // ============================================
  async transferToUser(req: Request, res: Response) {
    try {
      const { fromWalletId, toUserEmail, amount } = req.body;
      const fromUserId = req.userId;

      // Validaciones básicas
      if (!fromWalletId || !toUserEmail || !amount) {
        return res.status(400).json({ 
          message: 'Faltan campos requeridos: fromWalletId, toUserEmail, amount' 
        });
      }

      if (amount <= 0) {
        return res.status(400).json({ message: 'El monto debe ser mayor a 0' });
      }

      // Verificar wallet origen
      const fromWallet = await prisma.wallet.findFirst({
        where: { 
          id: fromWalletId, 
          userId: fromUserId,
          isActive: true
        }
      });

      if (!fromWallet) {
        return res.status(404).json({ message: 'Wallet origen no encontrada' });
      }

      if (fromWallet.balance < amount) {
        return res.status(400).json({ 
          message: 'Saldo insuficiente',
          currentBalance: fromWallet.balance,
          requestedAmount: amount
        });
      }

      // Buscar usuario destino por email
      const toUser = await prisma.user.findUnique({
        where: { email: toUserEmail },
        include: { 
          wallets: {
            where: { 
              currency: fromWallet.currency,
              type: fromWallet.type,
              isActive: true
            }
          }
        }
      });

      if (!toUser) {
        return res.status(404).json({ message: 'Usuario destino no encontrado' });
      }

      // No permitir transferencia a sí mismo
      if (toUser.id === fromUserId) {
        return res.status(400).json({ message: 'No puedes transferirte a ti mismo' });
      }

      // Verificar que el usuario destino tenga una wallet compatible
      let toWallet = toUser.wallets[0];
      
      // Si no tiene wallet compatible, crear una automáticamente
      if (!toWallet) {
        toWallet = await prisma.wallet.create({
          data: {
            name: `Wallet recibida (${fromWallet.currency})`,
            type: fromWallet.type,
            currency: fromWallet.currency,
            userId: toUser.id
          }
        });
        console.log(`💰 Wallet automática creada para ${toUser.email}`);
      }

      // Realizar la transferencia como transacción atómica
      const result = await prisma.$transaction([
        // Debitar de wallet origen
        prisma.wallet.update({
          where: { id: fromWalletId },
          data: { balance: { decrement: amount } }
        }),
        // Acreditar a wallet destino
        prisma.wallet.update({
          where: { id: toWallet.id },
          data: { balance: { increment: amount } }
        }),
        // Registrar transacción
        prisma.transaction.create({
          data: {
            type: 'TRANSFER',
            amount,
            currency: fromWallet.currency,
            status: 'COMPLETED',
            description: `Transferencia a ${toUser.email}`,
            walletId: fromWalletId,
            toWalletId: toWallet.id
          }
        })
      ]);

      // Obtener datos completos del destinatario (sin password)
      const safeToUser = {
        id: toUser.id,
        email: toUser.email,
        name: toUser.name
      };

      res.json({
        message: 'Transferencia exitosa',
        transfer: {
          amount,
          currency: fromWallet.currency,
          fromWallet: {
            id: fromWallet.id,
            name: fromWallet.name,
            newBalance: result[0].balance
          },
          toUser: safeToUser,
          toWallet: {
            id: toWallet.id,
            name: toWallet.name,
            newBalance: result[1].balance
          },
          transaction: {
            id: result[2].id,
            type: result[2].type,
            createdAt: result[2].createdAt
          }
        }
      });
    } catch (error) {
      console.error('Error en transferencia:', error);
      res.status(500).json({ 
        message: 'Error procesando transferencia',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  }

  // ============================================
  // MÉTODO OPCIONAL: Obtener historial de transferencias recibidas
  // ============================================
  async getIncomingTransfers(req: Request, res: Response) {
    try {
      const userId = req.userId;

      const incomingTransfers = await prisma.transaction.findMany({
        where: {
          toWallet: {
            userId: userId
          },
          type: 'TRANSFER'
        },
        include: {
          wallet: {
            select: {
              name: true,
              user: {
                select: {
                  email: true,
                  name: true
                }
              }
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });

      res.json(incomingTransfers);
    } catch (error) {
      console.error('Error obteniendo transferencias recibidas:', error);
      res.status(500).json({ message: 'Error obteniendo transferencias recibidas' });
    }
  }
}