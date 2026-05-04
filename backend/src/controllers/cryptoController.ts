import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { priceSimulator } from '../services/priceSimulator';

export class CryptoController {
  async getPrices(req: Request, res: Response) {
    try {
      const prices = priceSimulator.getAllPrices();
      res.json(prices);
    } catch (error) {
      console.error('Error obteniendo precios:', error);
      res.status(500).json({ message: 'Error obteniendo precios' });
    }
  }

  async buyCrypto(req: Request, res: Response) {
    try {
      const { fromWalletId, toWalletId, cryptoCurrency, amount } = req.body;
      const userId = req.userId;

      const fiatWallet = await prisma.wallet.findFirst({
        where: { id: fromWalletId, userId, type: 'FIAT' }
      });

      const cryptoWallet = await prisma.wallet.findFirst({
        where: { id: toWalletId, userId, type: 'CRYPTO', currency: cryptoCurrency }
      });

      if (!fiatWallet || !cryptoWallet) {
        return res.status(404).json({ message: 'Wallet no encontrada' });
      }

      const price = priceSimulator.getPrice(`${cryptoCurrency}-USD`);
      if (price === 0) {
        return res.status(400).json({ message: 'Criptomoneda no soportada' });
      }

      const costInUSD = amount * price;

      if (fiatWallet.balance < costInUSD) {
        return res.status(400).json({ message: 'Saldo insuficiente en USD' });
      }

      const result = await prisma.$transaction([
        prisma.wallet.update({
          where: { id: fromWalletId },
          data: { balance: { decrement: costInUSD } }
        }),
        prisma.wallet.update({
          where: { id: toWalletId },
          data: { balance: { increment: amount } }
        }),
        prisma.transaction.create({
          data: {
            type: 'BUY',
            amount,
            currency: cryptoCurrency,
            status: 'COMPLETED',
            description: `Compra de ${amount} ${cryptoCurrency} a $${price}`,
            walletId: toWalletId
          }
        })
      ]);

      res.json({
        message: 'Compra exitosa',
        amount,
        cryptoCurrency,
        price,
        totalUSD: costInUSD,
        newCryptoBalance: result[1].balance,
        newUSDBalance: result[0].balance
      });
    } catch (error) {
      console.error('Error comprando crypto:', error);
      res.status(500).json({ message: 'Error procesando compra' });
    }
  }

  async sellCrypto(req: Request, res: Response) {
    try {
      const { fromWalletId, toWalletId, cryptoCurrency, amount } = req.body;
      const userId = req.userId;

      const cryptoWallet = await prisma.wallet.findFirst({
        where: { id: fromWalletId, userId, type: 'CRYPTO', currency: cryptoCurrency }
      });

      const fiatWallet = await prisma.wallet.findFirst({
        where: { id: toWalletId, userId, type: 'FIAT' }
      });

      if (!cryptoWallet || !fiatWallet) {
        return res.status(404).json({ message: 'Wallet no encontrada' });
      }

      if (cryptoWallet.balance < amount) {
        return res.status(400).json({ message: 'Saldo insuficiente de crypto' });
      }

      const price = priceSimulator.getPrice(`${cryptoCurrency}-USD`);
      if (price === 0) {
        return res.status(400).json({ message: 'Criptomoneda no soportada' });
      }

      const usdReceived = amount * price;

      const result = await prisma.$transaction([
        prisma.wallet.update({
          where: { id: fromWalletId },
          data: { balance: { decrement: amount } }
        }),
        prisma.wallet.update({
          where: { id: toWalletId },
          data: { balance: { increment: usdReceived } }
        }),
        prisma.transaction.create({
          data: {
            type: 'SELL',
            amount,
            currency: cryptoCurrency,
            status: 'COMPLETED',
            description: `Venta de ${amount} ${cryptoCurrency} a $${price}`,
            walletId: fromWalletId
          }
        })
      ]);

      res.json({
        message: 'Venta exitosa',
        amount,
        cryptoCurrency,
        price,
        usdReceived,
        newCryptoBalance: result[0].balance,
        newUSDBalance: result[1].balance
      });
    } catch (error) {
      console.error('Error vendiendo crypto:', error);
      res.status(500).json({ message: 'Error procesando venta' });
    }
  }
}