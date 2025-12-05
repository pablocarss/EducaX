import { prisma } from "../infra/prisma.js";
import bcrypt from "bcrypt";

async function upsertUser(email: string, name: string, role: "ADMIN" | "PROFESSOR" | "ALUNO", password: string) {
  const hash = await bcrypt.hash(password, 10);
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    await prisma.user.update({ where: { email }, data: { name, role, passwordHash: hash } });
    console.log(`Updated user: ${email}`);
  } else {
    await prisma.user.create({ data: { email, name, role, passwordHash: hash } });
    console.log(`Created user: ${email}`);
  }
}

async function main() {
  await upsertUser("admin@gmail.com", "Admin", "ADMIN", "123456");
  await upsertUser("prof@gmail.com", "Professor", "PROFESSOR", "123456");
  console.log("Seed completed.");
}

main().then(() => prisma.$disconnect());

