import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "admin12345";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN", passwordHash, name: "Admin" },
    create: {
      email: adminEmail,
      name: "Admin",
      role: "ADMIN",
      passwordHash,
    },
  });

  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  });

  const tent = await prisma.page.upsert({
    where: { slug: "north-trail-tent" },
    update: {},
    create: {
      slug: "north-trail-tent",
      title: JSON.stringify({
        ru: "Палатка North Trail",
        en: "North Trail Tent",
        de: "North Trail Zelt",
      }),
      description: JSON.stringify({
        ru: "Двухместная палатка для трекинга. Лёгкая, водостойкая, ставится за 3 минуты.",
        en: "Two-person trekking tent. Lightweight, waterproof, pitches in 3 minutes.",
        de: "Zwei-Personen-Trekkingzelt. Leicht, wasserdicht, in 3 Minuten aufgebaut.",
      }),
      priceCents: 14900,
      coverImage:
        "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1400&q=80",
      colors: JSON.stringify([
        {
          name: { ru: "Хаки", en: "Khaki", de: "Khaki" },
          hex: "#7c8568",
          image:
            "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1400&q=80",
        },
        {
          name: { ru: "Оранжевый", en: "Orange", de: "Orange" },
          hex: "#d97742",
          image:
            "https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=1400&q=80",
        },
      ]),
      sizes: JSON.stringify(["2P", "3P"]),
      active: true,
    },
  });

  await prisma.page.upsert({
    where: { slug: "alpine-down-jacket" },
    update: {},
    create: {
      slug: "alpine-down-jacket",
      title: JSON.stringify({
        ru: "Пуховик Alpine",
        en: "Alpine Down Jacket",
        de: "Alpine Daunenjacke",
      }),
      description: JSON.stringify({
        ru: "Пуховик 800 fill power. Тёплый, лёгкий, упаковывается в свой карман.",
        en: "800 fill power down jacket. Warm, light, packs into its own pocket.",
        de: "Daunenjacke 800 Fuellkraft. Warm, leicht, im eigenen Beutel verstaubar.",
      }),
      priceCents: 22900,
      coverImage:
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1400&q=80",
      colors: JSON.stringify([
        {
          name: { ru: "Чёрный", en: "Black", de: "Schwarz" },
          hex: "#111111",
          image:
            "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1400&q=80",
        },
        {
          name: { ru: "Бордо", en: "Burgundy", de: "Bordeaux" },
          hex: "#7a1f2b",
          image:
            "https://images.unsplash.com/photo-1542060748-10c28b62716a?auto=format&fit=crop&w=1400&q=80",
        },
        {
          name: { ru: "Песочный", en: "Sand", de: "Sand" },
          hex: "#c8b48a",
          image:
            "https://images.unsplash.com/photo-1520975922323-a4dc7d61c2c7?auto=format&fit=crop&w=1400&q=80",
        },
      ]),
      sizes: JSON.stringify(["S", "M", "L", "XL"]),
      active: true,
    },
  });

  await prisma.page.upsert({
    where: { slug: "trail-runner-shoes" },
    update: {},
    create: {
      slug: "trail-runner-shoes",
      title: JSON.stringify({
        ru: "Кроссовки Trail Runner",
        en: "Trail Runner Shoes",
        de: "Trail Runner Schuhe",
      }),
      description: JSON.stringify({
        ru: "Кроссовки для трейла. Цепкая подошва, защита от воды, лёгкий вес.",
        en: "Trail running shoes. Grippy outsole, water-resistant, light.",
        de: "Trailrunning-Schuhe. Griffige Sohle, wasserabweisend, leicht.",
      }),
      priceCents: 12900,
      coverImage:
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1400&q=80",
      colors: JSON.stringify([
        {
          name: { ru: "Серый", en: "Grey", de: "Grau" },
          hex: "#4d5358",
          image:
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1400&q=80",
        },
        {
          name: { ru: "Зелёный", en: "Green", de: "Gruen" },
          hex: "#2f6b3a",
          image:
            "https://images.unsplash.com/photo-1600185365926-3a2e2bbb1b21?auto=format&fit=crop&w=1400&q=80",
        },
      ]),
      sizes: JSON.stringify(["40", "41", "42", "43", "44", "45"]),
      active: true,
    },
  });

  await prisma.promo.upsert({
    where: { code: "WELCOME10" },
    update: { active: true, percent: 10, pageId: null },
    create: { code: "WELCOME10", percent: 10, active: true },
  });

  await prisma.promo.upsert({
    where: { code: "TENT15" },
    update: { active: true, percent: 15, pageId: tent.id },
    create: { code: "TENT15", percent: 15, active: true, pageId: tent.id },
  });

  console.log("Seed complete.");
  console.log(`Admin: ${adminEmail} / ${adminPassword}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
