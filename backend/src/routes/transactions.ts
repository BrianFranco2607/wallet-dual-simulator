import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { TransactionController } from '../controllers/transactionController';

const router = Router();
const transactionController = new TransactionController();

/**
 * @swagger
 * tags:
 *   name: Transacciones
 *   description: Operaciones y movimientos
 */

/**
 * @swagger
 * /transactions:
 *   get:
 *     summary: Obtener historial de transacciones
 *     tags: [Transacciones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de transacciones
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Transaction'
 */
router.get('/', authMiddleware, transactionController.getUserTransactions.bind(transactionController));

/**
 * @swagger
 * /transactions/summary:
 *   get:
 *     summary: Obtener resumen de transacciones
 *     tags: [Transacciones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Resumen agrupado por tipo y moneda
 */
router.get('/summary', authMiddleware, transactionController.getTransactionSummary.bind(transactionController));

/**
 * @swagger
 * /transactions/incoming:
 *   get:
 *     summary: Obtener transferencias recibidas
 *     tags: [Transacciones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de transferencias entrantes
 */
router.get('/incoming', authMiddleware, transactionController.getIncomingTransfers.bind(transactionController));

/**
 * @swagger
 * /transactions/transfer:
 *   post:
 *     summary: Transferir fondos a otro usuario
 *     tags: [Transacciones]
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
 *               - toUserEmail
 *               - amount
 *             properties:
 *               fromWalletId:
 *                 type: integer
 *                 example: 1
 *               toUserEmail:
 *                 type: string
 *                 format: email
 *                 example: destino@example.com
 *               amount:
 *                 type: number
 *                 example: 100
 *     responses:
 *       200:
 *         description: Transferencia exitosa
 *       400:
 *         description: Saldo insuficiente o datos inválidos
 *       404:
 *         description: Usuario o wallet no encontrado
 */
router.post('/transfer', authMiddleware, transactionController.transferToUser.bind(transactionController));

/**
 * @swagger
 * /transactions/{id}:
 *   get:
 *     summary: Obtener detalle de una transacción
 *     tags: [Transacciones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detalle de la transacción
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Transaction'
 *       404:
 *         description: Transacción no encontrada
 */
router.get('/:id', authMiddleware, transactionController.getTransactionById.bind(transactionController));

export default router;