import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { CryptoController } from '../controllers/cryptoController';

const router = Router();
const cryptoController = new CryptoController();

/**
 * @swagger
 * tags:
 *   name: Crypto
 *   description: Operaciones con criptomonedas
 */

/**
 * @swagger
 * /crypto/prices:
 *   get:
 *     summary: Obtener precios actuales de criptomonedas
 *     tags: [Crypto]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Precios actuales
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 BTC-USD:
 *                   type: number
 *                   example: 50000
 *                 ETH-USD:
 *                   type: number
 *                   example: 3000
 */
router.get('/prices', authMiddleware, cryptoController.getPrices.bind(cryptoController));

/**
 * @swagger
 * /crypto/buy:
 *   post:
 *     summary: Comprar criptomonedas
 *     tags: [Crypto]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fromWalletId
 *               - toWalletId
 *               - cryptoCurrency
 *               - amount
 *             properties:
 *               fromWalletId:
 *                 type: integer
 *                 example: 1
 *               toWalletId:
 *                 type: integer
 *                 example: 2
 *               cryptoCurrency:
 *                 type: string
 *                 example: BTC
 *               amount:
 *                 type: number
 *                 example: 0.1
 *     responses:
 *       200:
 *         description: Compra exitosa
 *       400:
 *         description: Saldo insuficiente o datos inválidos
 *       404:
 *         description: Wallet no encontrada
 */
router.post('/buy', authMiddleware, cryptoController.buyCrypto.bind(cryptoController));

/**
 * @swagger
 * /crypto/sell:
 *   post:
 *     summary: Vender criptomonedas
 *     tags: [Crypto]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fromWalletId
 *               - toWalletId
 *               - cryptoCurrency
 *               - amount
 *             properties:
 *               fromWalletId:
 *                 type: integer
 *                 example: 2
 *               toWalletId:
 *                 type: integer
 *                 example: 1
 *               cryptoCurrency:
 *                 type: string
 *                 example: BTC
 *               amount:
 *                 type: number
 *                 example: 0.05
 *     responses:
 *       200:
 *         description: Venta exitosa
 *       400:
 *         description: Saldo insuficiente o datos inválidos
 *       404:
 *         description: Wallet no encontrada
 */
router.post('/sell', authMiddleware, cryptoController.sellCrypto.bind(cryptoController));

export default router;