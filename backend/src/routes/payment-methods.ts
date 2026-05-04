import { Router } from "express";
import prisma from "../lib/prisma";
import { authMiddleware } from "../middleware/auth";

const router = Router();

// ==================== BANK ACCOUNTS ====================

// Crear cuenta bancaria
router.post("/bank", authMiddleware, async (req, res) => {
  try {
    const { country, bankName, accountType, accountNumber, accountHolder, isDefault } = req.body;
    const userId = req.userId;

    const bankAccount = await prisma.bankAccount.create({
      data: {
        country,
        bankName,
        accountType,
        accountNumber,
        accountHolder,
        isDefault: isDefault || false,
        userId
      }
    });

    res.json(bankAccount);
  } catch (error) {
    console.error("Error creando cuenta bancaria:", error);
    res.status(500).json({ message: "Error creando cuenta bancaria" });
  }
});

// Obtener cuentas bancarias del usuario
router.get("/bank", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const accounts = await prisma.bankAccount.findMany({
      where: { userId }
    });
    res.json(accounts);
  } catch (error) {
    console.error("Error obteniendo cuentas bancarias:", error);
    res.status(500).json({ message: "Error obteniendo cuentas bancarias" });
  }
});

// Eliminar cuenta bancaria
router.delete("/bank/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    await prisma.bankAccount.deleteMany({
      where: {
        id: parseInt(id),
        userId
      }
    });

    res.json({ message: "Cuenta bancaria eliminada" });
  } catch (error) {
    console.error("Error eliminando cuenta bancaria:", error);
    res.status(500).json({ message: "Error eliminando cuenta bancaria" });
  }
});

// ==================== DIGITAL WALLETS ====================

// Crear billetera digital (Nequi, Daviplata, Mercado Pago, PIX)
router.post("/digital", authMiddleware, async (req, res) => {
  try {
    const { walletType, identifier, isDefault } = req.body;
    const userId = req.userId;

    const digitalWallet = await prisma.digitalWallet.create({
      data: {
        walletType,
        identifier,
        isDefault: isDefault || false,
        userId
      }
    });

    res.json(digitalWallet);
  } catch (error) {
    console.error("Error creando billetera digital:", error);
    res.status(500).json({ message: "Error creando billetera digital" });
  }
});

// Obtener billeteras digitales del usuario
router.get("/digital", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const wallets = await prisma.digitalWallet.findMany({
      where: { userId }
    });
    res.json(wallets);
  } catch (error) {
    console.error("Error obteniendo billeteras digitales:", error);
    res.status(500).json({ message: "Error obteniendo billeteras digitales" });
  }
});

// ==================== CRYPTO WALLETS ====================

// Crear wallet crypto (USDC, USDT)
router.post("/crypto", authMiddleware, async (req, res) => {
  try {
    const { currency, network, address, isDefault } = req.body;
    const userId = req.userId;

    const cryptoWallet = await prisma.cryptoWallet.create({
      data: {
        currency,
        network,
        address,
        isDefault: isDefault || false,
        userId
      }
    });

    res.json(cryptoWallet);
  } catch (error) {
    console.error("Error creando wallet crypto:", error);
    res.status(500).json({ message: "Error creando wallet crypto" });
  }
});

// Obtener wallets crypto del usuario
router.get("/crypto", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    const wallets = await prisma.cryptoWallet.findMany({
      where: { userId }
    });
    res.json(wallets);
  } catch (error) {
    console.error("Error obteniendo wallets crypto:", error);
    res.status(500).json({ message: "Error obteniendo wallets crypto" });
  }
});

export default router;