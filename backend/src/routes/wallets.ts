import { Router } from "express";
import prisma from "../lib/prisma";
import { authMiddleware } from "../middleware/auth";

const router = Router();
const MAX_WALLETS = 10;

/**
 * @swagger
 * tags:
 *   name: Wallets
 *   description: Gestión de billeteras
 */

/**
 * @swagger
 * /wallets:
 *   post:
 *     summary: Crear una nueva wallet
 *     tags: [Wallets]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - type
 *               - currency
 *             properties:
 *               name:
 *                 type: string
 *                 example: Mis Bitcoins
 *               type:
 *                 type: string
 *                 enum: [FIAT, CRYPTO]
 *                 example: CRYPTO
 *               currency:
 *                 type: string
 *                 example: BTC
 *     responses:
 *       200:
 *         description: Wallet creada exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Wallet'
 *       400:
 *         description: Límite de wallets alcanzado o datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: No autorizado
 */
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, type, currency } = req.body;
    const userId = req.userId;

    if (!name || !type || !currency) {
      return res.status(400).json({ message: "Faltan campos requeridos" });
    }

    const walletCount = await prisma.wallet.count({
      where: { userId }
    });

    if (walletCount >= MAX_WALLETS) {
      return res.status(400).json({ 
        message: `Has alcanzado el límite máximo de ${MAX_WALLETS} wallets por cuenta`,
        code: 'MAX_WALLETS_REACHED',
        currentCount: walletCount,
        maxAllowed: MAX_WALLETS
      });
    }

    const wallet = await prisma.wallet.create({
      data: {
        name,
        type,
        currency,
        userId,
      },
    });

    res.json({
      message: "Wallet creada exitosamente",
      wallet,
      walletCount: walletCount + 1,
      maxAllowed: MAX_WALLETS
    });
  } catch (error) {
    console.error("Error creando wallet:", error);
    res.status(500).json({ message: "Error creando wallet" });
  }
});

/**
 * @swagger
 * /wallets:
 *   get:
 *     summary: Obtener todas las wallets del usuario
 *     tags: [Wallets]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de wallets
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 wallets:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Wallet'
 *                 walletCount:
 *                   type: integer
 *                 maxAllowed:
 *                   type: integer
 */
router.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    const wallets = await prisma.wallet.findMany({
      where: { userId },
    });

    res.json({
      wallets,
      walletCount: wallets.length,
      maxAllowed: MAX_WALLETS
    });
  } catch (error) {
    console.error("Error obteniendo wallets:", error);
    res.status(500).json({ message: "Error obteniendo wallets" });
  }
});

/**
 * @swagger
 * /wallets/{id}:
 *   get:
 *     summary: Obtener una wallet específica
 *     tags: [Wallets]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID de la wallet
 *     responses:
 *       200:
 *         description: Datos de la wallet
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Wallet'
 *       404:
 *         description: Wallet no encontrada
 *       401:
 *         description: No autorizado
 */
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const wallet = await prisma.wallet.findFirst({
      where: { id: parseInt(id), userId },
    });

    if (!wallet) {
      return res.status(404).json({ message: "Wallet no encontrada" });
    }

    res.json(wallet);
  } catch (error) {
    console.error("Error obteniendo wallet:", error);
    res.status(500).json({ message: "Error obteniendo wallet" });
  }
});

export default router;