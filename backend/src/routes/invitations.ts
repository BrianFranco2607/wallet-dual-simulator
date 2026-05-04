import { Router } from "express";
import prisma from "../lib/prisma";
import { authMiddleware } from "../middleware/auth";
import crypto from 'crypto';

const router = Router();

// Crear una invitación
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { email, role, projectName, projectDescription, budget, currency } = req.body;
    const inviterId = req.userId;

    if (!email || !role) {
      return res.status(400).json({ message: "Email y rol requeridos" });
    }

    // Generar token único
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Expira en 7 días

    const invitation = await prisma.invitation.create({
      data: {
        email,
        role,
        projectName,
        projectDescription,
        budget: budget ? parseFloat(budget) : null,
        currency,
        token,
        expiresAt,
        inviterId
      }
    });

    // Aquí podrías enviar un email con el enlace de invitación
    // Ejemplo: http://localhost:5173/accept-invitation?token=${token}

    res.json({
      message: "Invitación creada exitosamente",
      invitation,
      link: `http://localhost:5173/accept-invitation?token=${token}`
    });
  } catch (error) {
    console.error("Error creando invitación:", error);
    res.status(500).json({ message: "Error creando invitación" });
  }
});

// Aceptar invitación con token
router.post("/accept", async (req, res) => {
  try {
    const { token } = req.body;
    const userId = req.userId; // El usuario debe estar logueado

    if (!token || !userId) {
      return res.status(400).json({ message: "Token y usuario requeridos" });
    }

    const invitation = await prisma.invitation.findUnique({
      where: { token }
    });

    if (!invitation) {
      return res.status(404).json({ message: "Invitación no encontrada" });
    }

    if (invitation.status !== "PENDING") {
      return res.status(400).json({ message: "Invitación ya expirada o aceptada" });
    }

    if (invitation.expiresAt < new Date()) {
      await prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: "EXPIRED" }
      });
      return res.status(400).json({ message: "Invitación expirada" });
    }

    // Actualizar invitación
    await prisma.invitation.update({
      where: { id: invitation.id },
      data: {
        status: "ACCEPTED",
        inviteeId: userId
      }
    });

    // Si la invitación tiene datos de proyecto, crear un contrato
    if (invitation.projectName && invitation.budget) {
      const contract = await prisma.contract.create({
        data: {
          title: invitation.projectName,
          description: invitation.projectDescription,
          budget: invitation.budget!,
          currency: invitation.currency || "USD",
          clientId: invitation.inviterId,
          freelancerId: userId,
          status: "PENDING"
        }
      });
      return res.json({ message: "Invitación aceptada y contrato creado", contract });
    }

    res.json({ message: "Invitación aceptada exitosamente" });
  } catch (error) {
    console.error("Error aceptando invitación:", error);
    res.status(500).json({ message: "Error aceptando invitación" });
  }
});

// Obtener invitaciones del usuario
router.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    const invitations = await prisma.invitation.findMany({
      where: {
        OR: [
          { inviterId: userId },
          { inviteeId: userId }
        ]
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(invitations);
  } catch (error) {
    console.error("Error obteniendo invitaciones:", error);
    res.status(500).json({ message: "Error obteniendo invitaciones" });
  }
});

export default router;