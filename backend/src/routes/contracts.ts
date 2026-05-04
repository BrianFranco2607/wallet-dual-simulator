import { Router } from "express";
import prisma from "../lib/prisma";
import { authMiddleware } from "../middleware/auth";

const router = Router();

// Crear un nuevo contrato (como cliente)
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, description, budget, currency, freelancerEmail } = req.body;
    const clientId = req.userId;

    if (!title || !budget || !currency) {
      return res.status(400).json({ message: "Faltan campos requeridos" });
    }

    // Buscar freelancer por email si se proporcionó
    let freelancerId = null;
    if (freelancerEmail) {
      const freelancer = await prisma.user.findUnique({
        where: { email: freelancerEmail }
      });
      if (freelancer) {
        freelancerId = freelancer.id;
      }
    }

    const contract = await prisma.contract.create({
      data: {
        title,
        description,
        budget,
        currency,
        clientId,
        freelancerId,
        status: freelancerId ? "PENDING" : "DRAFT"
      },
      include: {
        client: {
          select: { id: true, email: true, name: true }
        },
        freelancer: {
          select: { id: true, email: true, name: true }
        }
      }
    });

    res.json(contract);
  } catch (error) {
    console.error("Error creando contrato:", error);
    res.status(500).json({ message: "Error creando contrato" });
  }
});

// Obtener contratos del usuario (como cliente o freelancer)
router.get("/", authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    const contracts = await prisma.contract.findMany({
      where: {
        OR: [
          { clientId: userId },
          { freelancerId: userId }
        ]
      },
      include: {
        client: {
          select: { id: true, email: true, name: true }
        },
        freelancer: {
          select: { id: true, email: true, name: true }
        },
        milestones: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(contracts);
  } catch (error) {
    console.error("Error obteniendo contratos:", error);
    res.status(500).json({ message: "Error obteniendo contratos" });
  }
});

// Obtener un contrato específico
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contract = await prisma.contract.findFirst({
      where: {
        id: parseInt(id),
        OR: [
          { clientId: userId },
          { freelancerId: userId }
        ]
      },
      include: {
        client: {
          select: { id: true, email: true, name: true }
        },
        freelancer: {
          select: { id: true, email: true, name: true }
        },
        milestones: true,
        payments: true
      }
    });

    if (!contract) {
      return res.status(404).json({ message: "Contrato no encontrado" });
    }

    res.json(contract);
  } catch (error) {
    console.error("Error obteniendo contrato:", error);
    res.status(500).json({ message: "Error obteniendo contrato" });
  }
});

// Aceptar un contrato (como freelancer)
router.post("/:id/accept", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contract = await prisma.contract.findFirst({
      where: {
        id: parseInt(id),
        freelancerId: userId,
        status: "PENDING"
      }
    });

    if (!contract) {
      return res.status(404).json({ message: "Contrato no encontrado o no disponible" });
    }

    const updated = await prisma.contract.update({
      where: { id: parseInt(id) },
      data: {
        status: "ACTIVE",
        acceptedAt: new Date()
      }
    });

    res.json(updated);
  } catch (error) {
    console.error("Error aceptando contrato:", error);
    res.status(500).json({ message: "Error aceptando contrato" });
  }
});

// Completar un contrato (marcar como completado)
router.post("/:id/complete", authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const contract = await prisma.contract.findFirst({
      where: {
        id: parseInt(id),
        OR: [
          { clientId: userId },
          { freelancerId: userId }
        ],
        status: "ACTIVE"
      }
    });

    if (!contract) {
      return res.status(404).json({ message: "Contrato no encontrado" });
    }

    const updated = await prisma.contract.update({
      where: { id: parseInt(id) },
      data: {
        status: "COMPLETED",
        completedAt: new Date()
      }
    });

    res.json(updated);
  } catch (error) {
    console.error("Error completando contrato:", error);
    res.status(500).json({ message: "Error completando contrato" });
  }
});

export default router;