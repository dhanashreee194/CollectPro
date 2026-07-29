import {
  PrismaClient,
  UserRole,
  MemberType,
  MemberStatus,
  PaymentMode,
} from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("Admin@123", 10);

  await prisma.user.upsert({
    where: { email: "admin@collectpro.com" },
    update: {},
    create: {
      name: "Administrator",
      email: "admin@collectpro.com",
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
  });

  const staffPassword = await bcrypt.hash("Staff@123", 10);
  await prisma.user.upsert({
    where: { email: "staff@collectpro.com" },
    update: {},
    create: {
      name: "Staff User",
      email: "staff@collectpro.com",
      password: staffPassword,
      role: UserRole.STAFF,
    },
  });

  const categoryNames = [
    { name: "Grocery", description: "Grocery and provisional stores" },
    { name: "Medical", description: "Clinics, pharmacies and hospitals" },
    { name: "Hotel", description: "Hotels and lodging" },
    { name: "Other", description: "Other business categories" },
  ];

  const categories = [];
  for (const category of categoryNames) {
    const saved = await prisma.businessCategory.upsert({
      where: { name: category.name },
      update: {
        description: category.description,
        isActive: true,
      },
      create: category,
    });
    categories.push(saved);
  }

  // Deactivate extra legacy categories if present, keep schema clean for demos
  await prisma.businessCategory.updateMany({
    where: {
      name: {
        notIn: categoryNames.map((c) => c.name),
      },
    },
    data: { isActive: false },
  });

  const memberSeeds = [
    { name: "Rahul Sharma", mobile: "9876543210", memberType: MemberType.MEMBER, address: "Pune", notes: "Regular member" },
    { name: "Priya Patel", mobile: "9876543211", memberType: MemberType.MEMBER, address: "Mumbai", notes: null },
    { name: "Amit Kumar", mobile: "9876543212", memberType: MemberType.MEMBER, address: "Nashik", notes: "VIP" },
    { name: "Sneha Desai", mobile: "9876543213", memberType: MemberType.MEMBER, address: "Nagpur", notes: null },
    { name: "Vikram Singh", mobile: "9876543214", memberType: MemberType.MEMBER, address: "Pune", notes: null },
    { name: "Anita Joshi", mobile: "9876543215", memberType: MemberType.MEMBER, address: "Satara", notes: null },
    { name: "Guest One", mobile: "9876543216", memberType: MemberType.GUEST, address: "Pune", notes: "Walk-in guest" },
    { name: "Guest Two", mobile: "9876543217", memberType: MemberType.GUEST, address: "Mumbai", notes: null },
    { name: "Ravi Mehta", mobile: "9876543218", memberType: MemberType.MEMBER, address: "Thane", notes: null },
    { name: "Guest Three", mobile: "9876543219", memberType: MemberType.GUEST, address: "Pune", notes: "Event guest" },
  ];

  const members = [];
  for (let i = 0; i < memberSeeds.length; i++) {
    const seed = memberSeeds[i];
    const category = categories[i % categories.length];
    const member = await prisma.member.upsert({
      where: { mobile: seed.mobile },
      update: {
        name: seed.name,
        memberType: seed.memberType,
        address: seed.address,
        notes: seed.notes,
        status: MemberStatus.ACTIVE,
        categoryId: category.id,
      },
      create: {
        ...seed,
        joiningDate: new Date(Date.now() - i * 86400000 * 3),
        status: MemberStatus.ACTIVE,
        categoryId: category.id,
      },
    });
    members.push(member);
  }

  const existingPayments = await prisma.payment.count();
  if (existingPayments < 15) {
    await prisma.payment.deleteMany();

    const modes = [
      PaymentMode.CASH,
      PaymentMode.UPI,
      PaymentMode.CARD,
      PaymentMode.CHEQUE,
    ];
    const amounts = [500, 1000, 1500, 2000, 2500, 750, 1250, 3000, 450, 1800, 2200, 900, 1100, 3500, 600];

    for (let i = 0; i < 15; i++) {
      const member = members[i % members.length];
      await prisma.payment.create({
        data: {
          amount: amounts[i],
          paymentDate: new Date(Date.now() - i * 86400000),
          paymentMode: modes[i % modes.length],
          referenceNumber:
            modes[i % modes.length] === PaymentMode.CASH
              ? null
              : `REF-${1000 + i}`,
          notes: i % 3 === 0 ? "Seed payment" : null,
          memberId: member.id,
        },
      });
    }
  }

  console.log("✅ Database seeded successfully");
  console.log("   Admin: admin@collectpro.com / Admin@123");
  console.log("   Staff: staff@collectpro.com / Staff@123");
  console.log("   Categories: 4 | Members: 10 | Payments: 15");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
