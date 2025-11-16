import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

function calculateWQI(ph: number, turbidity: number, tds: number, doVal: number) {
  // Simple WQI calculation (you can replace with NSF or BIS formula later)
  const q_ph = (ph >= 6.5 && ph <= 8.5) ? 100 : 50;
  const q_turbidity = Math.max(0, 100 - turbidity * 2);
  const q_tds = Math.max(0, 100 - (tds / 10));
  const q_do = Math.min(100, (doVal / 9) * 100);

  return Number(((q_ph + q_turbidity + q_tds + q_do) / 4).toFixed(2));
}

async function main() {
  console.log("🌊 Seeding water quality data...");

  await prisma.waterQuality.deleteMany();
  console.log("🗑️  Cleared existing data");

  const locations = ["River Delta A", "Lake Station B", "Reservoir C", "Coastal Point D"];
  const data: any[] = [];

  const now = Date.now();
  const start = now - 30 * 24 * 60 * 60 * 1000;

  for (let i = 0; i < 60; i++) {
    const timestamp = new Date(start + (i * (now - start)) / 60);
    const progress = i / 60;

    // Base parameters
    let ph = 7.2 + Math.sin(progress * Math.PI * 2) * 0.8 + (Math.random() * 0.3 - 0.15);
    ph = Math.max(6.0, Math.min(8.5, ph));

    let turbidity = 2.5 + Math.random() * 2;
    if (Math.random() > 0.85) turbidity += Math.random() * 8;
    turbidity = Math.min(25, turbidity);

    let tds = 280 + Math.sin(progress * Math.PI) * 50 + (Math.random() * 60 - 30);
    tds = Math.max(150, Math.min(600, tds));

    let temperature = 22 + Math.sin(progress * Math.PI * 4) * 5 + (Math.random() * 2 - 1);

    let doVal = 8.5 - ((temperature - 20) * 0.15) + (Math.random() * 1.5 - 0.75);
    doVal = Math.max(4, Math.min(12, doVal));

    // New parameters (realistic environmental values)
    const bod = Number((2 + Math.random() * 3).toFixed(2)); // 2–5 mg/L
    const cod = Number((10 + Math.random() * 20).toFixed(2)); // 10–30 mg/L
    const nitrates = Number((1 + Math.random() * 5).toFixed(2)); // 1–6 mg/L
    const chlorides = Number((20 + Math.random() * 80).toFixed(2)); // 20–100 mg/L
    const hardness = Number((100 + Math.random() * 150).toFixed(2)); // 100–250 mg/L
    const alkalinity = Number((80 + Math.random() * 70).toFixed(2)); // 80–150 mg/L
    const ec = Number((300 + Math.random() * 300).toFixed(2)); // 300–600 µS/cm
    const totalColiform = Number((10 + Math.random() * 100).toFixed(2)); // 10–110 CFU
    const fecalColiform = Number((5 + Math.random() * 50).toFixed(2)); // 5–55 CFU

    const wqi = calculateWQI(ph, turbidity, tds, doVal);

    data.push({
      location: locations[i % locations.length],
      ph,
      turbidity,
      tds,
      temperature,
      do: doVal,
      bod,
      cod,
      nitrates,
      chlorides,
      hardness,
      alkalinity,
      ec,
      totalColiform,
      fecalColiform,
      wqi,
      createdAt: timestamp,
    });
  }

  const recent = new Date();

  // Alert 1: High turbidity
  data.push({
    location: "River Delta A",
    ph: 7.1,
    turbidity: 15.5,
    tds: 320,
    temperature: 23.5,
    do: 7.2,
    bod: 3.4,
    cod: 21.5,
    nitrates: 4.1,
    chlorides: 55,
    hardness: 150,
    alkalinity: 120,
    ec: 420,
    totalColiform: 80,
    fecalColiform: 40,
    wqi: calculateWQI(7.1, 15.5, 320, 7.2),
    createdAt: new Date(recent.getTime() - 2 * 60 * 60 * 1000),
  });

  // Alert 2: Low pH
  data.push({
    location: "Lake Station B",
    ph: 6.2,
    turbidity: 3.5,
    tds: 290,
    temperature: 24.0,
    do: 6.8,
    bod: 3.0,
    cod: 22,
    nitrates: 3.2,
    chlorides: 40,
    hardness: 160,
    alkalinity: 110,
    ec: 390,
    totalColiform: 70,
    fecalColiform: 33,
    wqi: calculateWQI(6.2, 3.5, 290, 6.8),
    createdAt: new Date(recent.getTime() - 1 * 60 * 60 * 1000),
  });

  // Good reading
  data.push({
    location: "River Delta A",
    ph: 7.4,
    turbidity: 3.2,
    tds: 285,
    temperature: 23.8,
    do: 7.5,
    bod: 2.2,
    cod: 15,
    nitrates: 2.8,
    chlorides: 45,
    hardness: 140,
    alkalinity: 100,
    ec: 360,
    totalColiform: 35,
    fecalColiform: 15,
    wqi: calculateWQI(7.4, 3.2, 285, 7.5),
    createdAt: new Date(recent.getTime() - 5 * 60 * 1000),
  });

  await prisma.waterQuality.createMany({ data });

  console.log(`✅ Seeded ${data.length} water quality readings`);
}

main()
  .catch(e => {
    console.error("❌ Error seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
