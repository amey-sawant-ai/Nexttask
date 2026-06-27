import express from "express";
import cors from "cors";
import helmet from "helmet";
import taskRoutes from "./routes/task.routes";
import authRoutes from "./routes/auth.routes";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import { requestLogger } from "./middleware/logger";

const app = express();

// ── Security Middleware ──────────────────────────────────────
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// ── Body Parsing ─────────────────────────────────────────────
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// ── NoSQL Injection Prevention ───────────────────────────────
// Custom sanitizer (express-mongo-sanitize is incompatible with Express 5's read-only req.query)
const sanitizeValue = (obj: unknown): unknown => {
  if (typeof obj !== "object" || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeValue);

  const clean: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj as Record<string, unknown>)) {
    if (key.startsWith("$")) continue; // Strip keys starting with $
    clean[key] = sanitizeValue(val);
  }
  return clean;
};

app.use((req, _res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeValue(req.body);
  }
  next();
});

// ── Request Logging ──────────────────────────────────────────
app.use(requestLogger);

// ── Health Check ─────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "OK" });
});

// ── API Routes ───────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// ── Error Handling ───────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

export default app;
