import { Router } from "express";
import { prisma } from "../infra/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { z } from "zod";
import bcrypt from "bcrypt";

const router = Router();
router.use(requireAuth, requireRole(["ADMIN"]));

// Courses CRUD
const courseSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(2),
  targetAudience: z.string().min(2),
  price: z.number().nonnegative(),
  workloadHours: z.number().int().nonnegative(),
  imageBase64: z.string().min(10).optional(),
});

router.get("/courses", async (_req, res) => {
  const courses = await prisma.course.findMany({
    include: {
      modules: {
        include: {
          lessons: {
            include: { quiz: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  res.status(200).json({ courses });
});

router.post("/courses", async (req, res) => {
  const parsed = courseSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const ownerId = res.locals.user.id as string;
  const data = parsed.data;
  const course = await prisma.course.create({
    data: {
      title: data.title,
      description: data.description,
      targetAudience: data.targetAudience,
      price: data.price,
      workloadHours: data.workloadHours,
      imageBytes: data.imageBase64 ? Buffer.from(data.imageBase64, "base64") : null,
      ownerId,
    },
  });
  res.status(201).json({ course });
});

router.put("/courses/:id", async (req, res) => {
  const parsed = courseSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const { id } = req.params;
  const d = parsed.data;
  const data = {
    ...(d.title !== undefined && { title: d.title }),
    ...(d.description !== undefined && { description: d.description }),
    ...(d.targetAudience !== undefined && { targetAudience: d.targetAudience }),
    ...(d.price !== undefined && { price: d.price }),
    ...(d.workloadHours !== undefined && { workloadHours: d.workloadHours }),
    ...(d.imageBase64 !== undefined && { imageBytes: d.imageBase64 ? Buffer.from(d.imageBase64, "base64") : null }),
  };
  const course = await prisma.course.update({ where: { id }, data });
  res.status(200).json({ course });
});

router.delete("/courses/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.course.delete({ where: { id } });
  res.status(204).send();
});

// Modules
const moduleSchema = z.object({ title: z.string().min(2), order: z.number().int().nonnegative() });
router.post("/courses/:courseId/modules", async (req, res) => {
  const parsed = moduleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const { courseId } = req.params;
  const mod = await prisma.module.create({ data: { courseId, title: parsed.data.title, order: parsed.data.order } });
  res.status(201).json({ module: mod });
});
router.put("/modules/:id", async (req, res) => {
  const parsed = moduleSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const { id } = req.params;
  const d = parsed.data;
  const data = {
    ...(d.title !== undefined && { title: d.title }),
    ...(d.order !== undefined && { order: d.order }),
  };
  const mod = await prisma.module.update({ where: { id }, data });
  res.status(200).json({ module: mod });
});
router.delete("/modules/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.module.delete({ where: { id } });
  res.status(204).send();
});

// Lessons
const lessonSchema = z.object({
  title: z.string().min(2),
  videoProvider: z.enum(["YOUTUBE", "VIMEO"]),
  videoId: z.string().min(3),
  durationSeconds: z.number().int().positive(),
  supportMaterialUrl: z.string().url().optional(),
});
router.post("/modules/:moduleId/lessons", async (req, res) => {
  const parsed = lessonSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const { moduleId } = req.params;
  const d = parsed.data;
  const data = {
    moduleId,
    title: d.title,
    videoProvider: d.videoProvider,
    videoId: d.videoId,
    durationSeconds: d.durationSeconds,
    supportMaterialUrl: d.supportMaterialUrl ?? null,
  };
  const lesson = await prisma.lesson.create({ data });
  res.status(201).json({ lesson });
});
router.put("/lessons/:id", async (req, res) => {
  const parsed = lessonSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const { id } = req.params;
  const d = parsed.data;
  const data = {
    ...(d.title !== undefined && { title: d.title }),
    ...(d.videoProvider !== undefined && { videoProvider: d.videoProvider }),
    ...(d.videoId !== undefined && { videoId: d.videoId }),
    ...(d.durationSeconds !== undefined && { durationSeconds: d.durationSeconds }),
    ...(d.supportMaterialUrl !== undefined && { supportMaterialUrl: d.supportMaterialUrl ?? null }),
  };
  const lesson = await prisma.lesson.update({ where: { id }, data });
  res.status(200).json({ lesson });
});
router.delete("/lessons/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.lesson.delete({ where: { id } });
  res.status(204).send();
});

// Quiz (one per lesson)
const quizSchema = z.object({ dataJson: z.string().min(2), passScore: z.number().int().min(0).max(100).optional() });
router.post("/lessons/:lessonId/quiz", async (req, res) => {
  const { lessonId } = req.params;
  const parsed = quizSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const exists = await prisma.quiz.findUnique({ where: { lessonId } });
  const base = { dataJson: parsed.data.dataJson, passScore: parsed.data.passScore ?? 70 };
  const quiz = exists
    ? await prisma.quiz.update({ where: { lessonId }, data: base })
    : await prisma.quiz.create({ data: { lessonId, ...base } });
  res.status(200).json({ quiz });
});
router.get("/lessons/:lessonId/quiz", async (req, res) => {
  const { lessonId } = req.params;
  const quiz = await prisma.quiz.findUnique({ where: { lessonId } });
  res.status(200).json({ quiz });
});
router.delete("/quiz/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.quiz.delete({ where: { id } });
  res.status(204).send();
});

// Certificate Templates
const templateSchema = z.object({ name: z.string().min(2), layoutJson: z.string().min(2) });
router.get("/certificate-templates", async (_req, res) => {
  const items = await prisma.certificateTemplate.findMany();
  res.status(200).json({ templates: items });
});
router.post("/certificate-templates", async (req, res) => {
  const parsed = templateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const item = await prisma.certificateTemplate.create({ data: parsed.data });
  res.status(201).json({ template: item });
});
router.put("/certificate-templates/:id", async (req, res) => {
  const parsed = templateSchema.partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const { id } = req.params;
  const d = parsed.data;
  const data = {
    ...(d.name !== undefined && { name: d.name }),
    ...(d.layoutJson !== undefined && { layoutJson: d.layoutJson }),
  };
  const item = await prisma.certificateTemplate.update({ where: { id }, data });
  res.status(200).json({ template: item });
});
router.delete("/certificate-templates/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.certificateTemplate.delete({ where: { id } });
  res.status(204).send();
});

// Users (Admin create/update/delete ALUNO/PROFESSOR)
const userSchema = z.object({ name: z.string().min(2), email: z.string().email(), role: z.enum(["ALUNO", "PROFESSOR", "ADMIN"]).default("ALUNO"), password: z.string().min(6) });
router.get("/users", async (_req, res) => {
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" } });
  res.status(200).json({ users });
});
router.post("/users", async (req, res) => {
  const parsed = userSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const exists = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (exists) return res.status(409).json({ error: "Email já cadastrado" });
  const hash = await bcrypt.hash(parsed.data.password, 10);
  const user = await prisma.user.create({ data: { name: parsed.data.name, email: parsed.data.email, role: parsed.data.role, passwordHash: hash } });
  res.status(201).json({ user });
});
router.put("/users/:id", async (req, res) => {
  const parsed = userSchema.omit({ password: true }).partial().safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const { id } = req.params;
  const d = parsed.data;
  const data = {
    ...(d.name !== undefined && { name: d.name }),
    ...(d.email !== undefined && { email: d.email }),
    ...(d.role !== undefined && { role: d.role }),
  };
  const user = await prisma.user.update({ where: { id }, data });
  res.status(200).json({ user });
});
router.delete("/users/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.user.delete({ where: { id } });
  res.status(204).send();
});

// Enrollments (link aluno ao curso)
const enrollSchema = z.object({ studentId: z.string().uuid(), courseId: z.string().uuid() });
router.post("/enrollments", async (req, res) => {
  const parsed = enrollSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Dados inválidos" });
  const enr = await prisma.enrollment.create({ data: parsed.data });
  res.status(201).json({ enrollment: enr });
});
router.delete("/enrollments/:id", async (req, res) => {
  const { id } = req.params;
  await prisma.enrollment.delete({ where: { id } });
  res.status(204).send();
});

export default router;
