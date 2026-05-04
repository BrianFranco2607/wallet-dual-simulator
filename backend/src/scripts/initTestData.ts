import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';
import { Wallet } from '@prisma/client';

async function createTestUser() {
  try {
    console.log('🔄 Creando usuario de prueba...');

    const existingUser = await prisma.user.findUnique({
      where: { email: 'test@example.com' },
      include: { wallets: true }
    });

    if (existingUser) {
      console.log('⚠️ El usuario de prueba ya existe');
      console.log('📧 Email:', existingUser.email);
      console.log('💳 Wallets:');
      existingUser.wallets.forEach((wallet: Wallet) => {
        console.log(`   - ${wallet.name}: ${wallet.balance} ${wallet.currency} (${wallet.type})`);
      });
      return existingUser;
    }

    const hashedPassword = await bcrypt.hash('test123', 10);

    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        password: hashedPassword,
        name: 'Usuario Test',
        wallets: {
          create: [
            { name: 'Mi USD', type: 'FIAT', currency: 'USD', balance: 10000 },
            { name: 'Mi EUR', type: 'FIAT', currency: 'EUR', balance: 5000 },
            { name: 'Mis Bitcoins', type: 'CRYPTO', currency: 'BTC', balance: 0.5 },
            { name: 'Mis Ethereum', type: 'CRYPTO', currency: 'ETH', balance: 5 }
          ]
        }
      },
      include: { wallets: true }
    });

    console.log('✅ Usuario de prueba creado exitosamente');
    console.log('📧 Email:', user.email);
    console.log('🔑 Password:', 'test123');
    console.log('💳 Wallets:');
    user.wallets.forEach((wallet: Wallet) => {
      console.log(`   - ${wallet.name}: ${wallet.balance} ${wallet.currency} (${wallet.type})`);
    });
    
    return user;
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  }
}

createTestUser()
  .then(() => {
    console.log('✨ Script completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Error fatal:', error);
    process.exit(1);
  });