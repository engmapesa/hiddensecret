import dotenv from 'dotenv';
dotenv.config();
import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";

import authRoutes from "./routes/auth.js";
import bookRoutes from "./routes/books.js";
import courseRoutes from "./routes/courses.js";
import userRoutes from "./routes/userRoutes.js";
import paymentRoutes from './routes/payments.js';
import webhookRoutes from "./routes/webhook.js";


const app = express();
const PORT = Number(process.env.PORT || 5000);
const UPLOAD_DIR = process.env.UPLOAD_DIR || "./uploads";

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(cors()); // for dev, wide open; restrict origin in prod
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// static file serving for uploaded images
app.use("/uploads", express.static(path.resolve(UPLOAD_DIR)));

// health
app.get("/health", (_req, res) => res.json({ ok: true }));

// routes
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/users", userRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/webhook", webhookRoutes);

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
