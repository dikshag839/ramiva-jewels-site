import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import path from "path";
import fs from "fs";
import pkg from "pg";

dotenv.config();
const { Pool } = pkg;

const app = express();
app.use(cors());
app.use(express.json());

const uploadDir = path.join(process.cwd(), "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
app.use("/uploads", express.static(uploadDir));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const safeName = Date.now() + "-" + file.originalname.replace(/\s+/g, "_");
    cb(null, safeName);
  }
});
const upload = multer({ storage, limits: { fileSize: 25 * 1024 * 1024 } });

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "ramiva-backend" });
});

app.get("/api/reviews", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10);
    const sql =
      limit > 0
        ? "SELECT * FROM reviews WHERE is_approved = TRUE ORDER BY created_at DESC LIMIT $1"
        : "SELECT * FROM reviews WHERE is_approved = TRUE ORDER BY created_at DESC";
    const { rows } = await pool.query(sql, limit > 0 ? [limit] : []);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.post("/api/reviews", upload.single("media"), async (req, res) => {
  try {
    const { name, rating, review_text } = req.body;
    if (!name || !rating || !review_text) {
      return res.status(400).json({ error: "Name, rating, and review_text are required" });
    }

    let mediaPath = null;
    let mediaType = null;

    if (req.file) {
      mediaPath = `/uploads/${req.file.filename}`;
      mediaType = req.file.mimetype.startsWith("video/") ? "video" : "image";
    }

    await pool.query(
      `INSERT INTO reviews (name, rating, review_text, media_path, media_type, is_approved)
       VALUES ($1, $2, $3, $4, $5, TRUE)`,
      [name, Number(rating), review_text, mediaPath, mediaType]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Insert error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});