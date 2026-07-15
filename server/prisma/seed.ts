import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("Admin@123", 10);

  // Create Admin User
  await prisma.user.upsert({
    where: {
      email: "admin@collectpro.com",
    },
    update: {},
    create: {
      name: "Administrator",
      email: "admin@collectpro.com",
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });

  // Business Categories
  const categories = [
    "Grocery",
    "Medical",
    "Hotel",
    "Restaurant",
    "Salon",
    "Education",
    "Transport",
    "Electronics",
    "Clothing",
    "Other",
  ];

  for (const name of categories) {
    await prisma.businessCategory.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  console.log("✅ Database seeded successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
