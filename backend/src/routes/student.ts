import { Router } from "express";
import { prisma } from "../infra/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { z } from "zod";
import bcrypt from "bcrypt";

const router = Router();

router.get("/profile", requireAuth, async (_req, res) => {
  const { id } = res.locals.user as { id: string };
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, avatarBytes: true, cpf: true, address: true },
  });
  return res.status(200).json({ user });
});

router.put("/profile", requireAuth, async (req, res) => {
  const schema = z.object({
    name: z.string().min(2),
    avatarBase64: z.string().min(10).optional(),
    cpf: z.string().min(11).max(14).optional(),
    address: z.string().min(4).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const { id } = res.locals.user as { id: string };
  const d = parsed.data;
  const data: any = {
    ...(d.name !== undefined && { name: d.name }),
    ...(d.cpf !== undefined && { cpf: d.cpf }),
    ...(d.address !== undefined && { address: d.address }),
    ...(d.avatarBase64 !== undefined && { avatarBytes: d.avatarBase64 ? Buffer.from(d.avatarBase64, "base64") : null }),
  };
  const user = await prisma.user.update({ where: { id }, data, select: { id: true, name: true, email: true, role: true, avatarBytes: true, cpf: true, address: true } });
  return res.status(200).json({ user });
});

router.put("/password", requireAuth, async (req, res) => {
  const schema = z.object({ currentPassword: z.string().min(6), newPassword: z.string().min(6) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const { id } = res.locals.user as { id: string };
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return res.status(404).json({ error: "Usuário não encontrado" });
  const ok = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "Senha atual incorreta" });
  const hash = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({ where: { id }, data: { passwordHash: hash } });
  return res.status(204).send();
});

router.get("/courses", requireAuth, async (_req, res) => {
  const { id } = res.locals.user as { id: string };
  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: id },
    include: { course: true },
    orderBy: { createdAt: "desc" },
  });
  return res.status(200).json({ enrollments });
});

router.get("/certificates", requireAuth, async (_req, res) => {
  const { id } = res.locals.user as { id: string };
  const certs = await prisma.certificate.findMany({
    where: { enrollment: { studentId: id } },
    include: { enrollment: { include: { course: true } }, template: true },
    orderBy: { issuedAt: "desc" },
  });
  return res.status(200).json({ certificates: certs });
});

export default router;
