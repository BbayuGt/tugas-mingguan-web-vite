import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const userCount = await prisma.user.count();
  if (userCount === 0) {
    const hashedPassword = await bcrypt.hash('Admin123!', 10);
    await prisma.user.create({
      data: {
        username: 'admin',
        email: 'admin@theshore.local',
        password: hashedPassword,
        role: 'admin',
      },
    });
    console.log('Seeded default admin user (admin@theshore.local).');
  } else {
    console.log(`Database already has ${userCount} user(s), skipping user seed.`);
  }

  const count = await prisma.message.count();
  if (count > 0) {
    console.log(`Database already has ${count} message(s), skipping seed.`);
    return;
  }

  await prisma.message.createMany({
    data: [
      {
        source: '192.168.1.1',
        message: 'Halo dari tepi pantai! Semoga harimu menyenangkan.',
        state: 'Approved',
        isAnonymous: true,
        createdAt: new Date('2026-12-01T08:00:00.000Z'),
      },
      {
        source: '192.168.1.69',
        message: 'Mencari teman ngobrol tentang musik indie.',
        state: 'Waiting for approval',
        isAnonymous: true,
        createdAt: new Date('2026-12-02T10:30:00.000Z'),
      },
      {
        source: '192.168.1.67',
        message: 'Spam test 12345',
        state: 'Rejected',
        isAnonymous: false,
        createdAt: new Date('2026-12-03T14:15:00.000Z'),
      },
    ],
  });

  console.log('Seeded 3 initial messages.');
}

main()
  .catch((error: unknown) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
