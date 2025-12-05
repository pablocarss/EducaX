import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/admin", requireAuth, requireRole(["ADMIN"]), (_req, res) => {
  res.status(200).json({ ok: true, role: "ADMIN" });
});

router.get("/professor", requireAuth, requireRole(["PROFESSOR"]), (_req, res) => {
  res.status(200).json({ ok: true, role: "PROFESSOR" });
});

router.get("/aluno", requireAuth, requireRole(["ALUNO"]), (_req, res) => {
  res.status(200).json({ ok: true, role: "ALUNO" });
});

export default router;
