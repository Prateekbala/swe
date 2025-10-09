import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const locations = ["River Thames", "Lake Michigan", "Ganges River", "Nile River", "Amazon River"];
  const data = [];
  for (let i = 0; i < 20; i++) {
    data.push({
      location: locations[i % locations.length],
      ph: parseFloat((Math.random() * (8.5 - 6.5) + 6.5).toFixed(2)),
      turbidity: parseFloat((Math.random() * 5).toFixed(2)),
      tds: Math.floor(Math.random() * (500 - 200) + 200),
      temperature: parseFloat((Math.random() * (25 - 15) + 15).toFixed(2)),
      do: parseFloat((Math.random() * (10 - 6) + 6).toFixed(2)),
      createdAt: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24 * 30) // random date in last 30 days
    });
  }
  await prisma.waterQuality.createMany({
    data,
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
