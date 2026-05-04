import { PrismaClient } from '@prisma/client'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import 'dotenv/config'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

// Configurar connection pool de PostgreSQL
const connectionString = process.env.DATABASE_URL!
const pool = new Pool({ connectionString })

// Crear adapter de Prisma para PostgreSQL
const adapter = new PrismaPg(pool)

// Crear cliente con el adapter (requerido en Prisma 7)
const prismaClientSingleton = () => {
  return new PrismaClient({
    adapter, // 👈 IMPORTANTE: el adapter es obligatorio
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'info', 'warn', 'error'] 
      : ['error'],
    errorFormat: 'pretty',
  })
}

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

export default prisma