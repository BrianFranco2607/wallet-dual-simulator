import { Router } from "express";
import prisma from "../lib/prisma";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import speakeasy from 'speakeasy';
import { authMiddleware } from "../middleware/auth";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Usuarios
 *   description: Gestión de usuarios y autenticación
 */

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: usuario@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: test123
 *               name:
 *                 type: string
 *                 example: Juan Pérez
 *               role:
 *                 type: string
 *                 enum: [CLIENT, FREELANCER]
 *                 example: FREELANCER
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *       400:
 *         description: Email ya registrado o datos inválidos
 *       500:
 *         description: Error del servidor
 */
router.post("/", async (req, res) => {
  try {
    const { email, password, name, role = "FREELANCER" } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: name || null,
        role,
      },
    });

    const { password: _, ...safeUser } = user;
    res.status(201).json(safeUser);
  } catch (error) {
    console.error("Error creating user:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Usuarios]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: test123
 *               twoFactorToken:
 *                 type: string
 *                 description: Código 2FA (requerido si el usuario tiene 2FA activado)
 *                 example: 123456
 *     responses:
 *       200:
 *         description: Login exitoso con tokens
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                   description: Token de acceso (24h)
 *                 refreshToken:
 *                   type: string
 *                   description: Token de refresco (7d)
 *                 expiresIn:
 *                   type: number
 *                   description: Tiempo de expiración en segundos
 *                 twoFactorEnabled:
 *                   type: boolean
 *                 role:
 *                   type: string
 *                 verified:
 *                   type: boolean
 *       401:
 *         description: Credenciales inválidas o 2FA requerido
 *       500:
 *         description: Error del servidor
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password, twoFactorToken } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    if (user.twoFactorEnabled && !twoFactorToken) {
      return res.status(401).json({ 
        message: "2FA token required",
        code: "2FA_REQUIRED"
      });
    }

    if (user.twoFactorEnabled && twoFactorToken) {
      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret!,
        encoding: 'base32',
        token: twoFactorToken,
        window: 1
      });

      if (!verified) {
        return res.status(401).json({ message: "Invalid 2FA token" });
      }
    }

    // Access Token - 24 horas
    const accessToken = jwt.sign(
      { userId: user.id, type: 'access' },
      process.env.JWT_SECRET || "supersecret",
      { expiresIn: "24h" }
    );

    // Refresh Token - 7 días
    const refreshToken = jwt.sign(
      { userId: user.id, type: 'refresh' },
      process.env.JWT_SECRET + 'refresh',
      { expiresIn: "7d" }
    );

    // Guardar refresh token
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken }
    });

    res.json({ 
      accessToken,
      refreshToken,
      expiresIn: 86400,
      twoFactorEnabled: user.twoFactorEnabled || false,
      role: user.role,
      verified: user.verified,
      kycStatus: user.kycStatus
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Login error" });
  }
});

/**
 * @swagger
 * /users/refresh:
 *   post:
 *     summary: Renovar access token
 */
router.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token required" });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_SECRET + 'refresh'
    ) as { userId: number };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const newAccessToken = jwt.sign(
      { userId: user.id, type: 'access' },
      process.env.JWT_SECRET || "supersecret",
      { expiresIn: "24h" }
    );

    res.json({
      accessToken: newAccessToken,
      expiresIn: 86400
    });
  } catch (error) {
    console.error("Refresh error:", error);
    res.status(401).json({ message: "Invalid refresh token" });
  }
});

/**
 * @swagger
 * /users/logout:
 *   post:
 *     summary: Cerrar sesión
 */
router.post("/logout", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;
    
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null }
    });

    res.json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ message: "Error during logout" });
  }
});

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Obtener perfil del usuario autenticado
 */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { 
        id: true, 
        email: true, 
        name: true,
        role: true,
        country: true,
        verified: true,
        kycStatus: true,
        twoFactorEnabled: true
      },
    });

    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    res.json(user);
  } catch (error) {
    console.error("Error fetching user:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
});

export default router;