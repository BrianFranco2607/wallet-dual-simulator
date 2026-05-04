import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { TwoFactorController } from '../controllers/twoFactorController';

const router = Router();
const twoFactorController = new TwoFactorController();

/**
 * @swagger
 * tags:
 *   name: 2FA
 *   description: Autenticación de dos factores
 */

/**
 * @swagger
 * /2fa/status:
 *   get:
 *     summary: Verificar estado de 2FA
 *     tags: [2FA]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estado actual del 2FA
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 enabled:
 *                   type: boolean
 *                   example: false
 */
router.get('/status', authMiddleware, twoFactorController.get2FAStatus.bind(twoFactorController));

/**
 * @swagger
 * /2fa/setup:
 *   post:
 *     summary: Configurar 2FA (genera QR)
 *     tags: [2FA]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Secreto y QR generados
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 secret:
 *                   type: string
 *                 qrCode:
 *                   type: string
 *                   description: QR en base64
 */
router.post('/setup', authMiddleware, twoFactorController.setup2FA.bind(twoFactorController));

/**
 * @swagger
 * /2fa/verify:
 *   post:
 *     summary: Verificar y activar 2FA
 *     tags: [2FA]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 example: 123456
 *     responses:
 *       200:
 *         description: 2FA activado exitosamente
 *       400:
 *         description: Código inválido
 */
router.post('/verify', authMiddleware, twoFactorController.verifyAndEnable2FA.bind(twoFactorController));

/**
 * @swagger
 * /2fa/disable:
 *   post:
 *     summary: Desactivar 2FA
 *     tags: [2FA]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 example: 123456
 *     responses:
 *       200:
 *         description: 2FA desactivado exitosamente
 *       400:
 *         description: Código inválido o 2FA no activado
 */
router.post('/disable', authMiddleware, twoFactorController.disable2FA.bind(twoFactorController));

export default router;