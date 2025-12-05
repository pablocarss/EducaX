import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { prisma } from "./infra/prisma.js";
import authRouter from "./routes/auth.js";
import certificateRouter from "./routes/certificates.js";
import portalRouter from "./routes/portal.js";
import studentRouter from "./routes/student.js";
import adminRouter from "./routes/admin.js";

const app = express();

app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());
const corsOptions = {
  origin(origin: string | undefined, callback: (err: Error | null, allow?: boolean | string) => void) {
    if (!origin) return callback(null, true);
    if (/^http:\/\/localhost:\d+$/.test(origin)) return callback(null, origin);
    if (/^http:\/\/\d+\.\d+\.\d+\.\d+:\d+$/.test(origin)) return callback(null, origin);
    return callback(null, false);
  },
  credentials: true,
};
app.use(cors(corsOptions));
app.use("/auth", authRouter);
app.use("/certificates", certificateRouter);
app.use("/portal", portalRouter);
app.use("/student", studentRouter);
app.use("/admin", adminRouter);

app.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).send({ status: "ok", db: "connected" });
  } catch {
    res.status(200).send({ status: "ok", db: "disconnected" });
  }
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
async function start() {
  try {
    await prisma.$connect();
  } catch {}
  app.listen(PORT, () => {
    console.log(`API running on http://localhost:${PORT}`);
  });
}

start();
