import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { FiatController } from '../controllers/fiatController';

const router = Router();
const fiatController = new FiatController();

/**
 * @swagger
 * tags:
 *   name: FIAT
 *   description: Operaciones con dinero FIAT
 */

/**
 * @swagger
 * /fiat/deposit:
 *   post:
 *     summary: Realizar un depósito
 *     tags: [FIAT]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - walletId
 *               - amount
 *               - currency
 *             properties:
 *               walletId:
 *                 type: integer
 *                 example: 1
 *               amount:
 *                 type: number
 *                 example: 1000
 *               currency:
 *                 type: string
 *                 example: USD
 *     responses:
 *       200:
 *         description: Depósito exitoso
 *       400:
 *         description: Datos inválidos
 *       404:
 *         description: Wallet no encontrada
 */
router.post('/deposit', authMiddleware, fiatController.deposit.bind(fiatController));

/**
 * @swagger
 * /fiat/withdraw:
 *   post:
 *     summary: Realizar un retiro
 *     tags: [FIAT]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - walletId
 *               - amount
 *               - currency
 *             properties:
 *               walletId:
 *                 type: integer
 *                 example: 1
 *               amount:
 *                 type: number
 *                 example: 500
 *               currency:
 *                 type: string
 *                 example: USD
 *     responses:
 *       200:
 *         description: Retiro exitoso
 *       400:
 *         description: Saldo insuficiente o datos inválidos
 *       404:
 *         description: Wallet no encontrada
 */
router.post('/withdraw', authMiddleware, fiatController.withdraw.bind(fiatController));

export default router;