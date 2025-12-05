import { Router } from "express";
import { prisma } from "../infra/prisma.js";
import { z } from "zod";

const router = Router();

router.get("/validate/:hash", async (req, res) => {
  const { hash } = req.params;
  const cert = await prisma.certificate.findUnique({ where: { hash } });
  if (!cert) return res.status(404).json({ valid: false });
  return res.status(200).json({ valid: true, certificateId: cert.id, enrollmentId: cert.enrollmentId });
});

router.post("/validate", async (req, res) => {
  const schema = z.object({ hash: z.string().min(10) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "hash inválido" });
  const cert = await prisma.certificate.findUnique({ where: { hash: parsed.data.hash } });
  if (!cert) return res.status(404).json({ valid: false });
  return res.status(200).json({ valid: true, certificateId: cert.id, enrollmentId: cert.enrollmentId });
});

export default router;
