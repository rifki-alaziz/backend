import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import path from "path";
import multer from "multer";
import { requestLogger } from "./middleware/logger";
import { requireAuth } from "./middleware/auth";
import { initializeDatabase } from "./config/initDB";

// Routes Import
import studentRoutes from "./routes/studentRoutes";
import teacherRoutes from "./routes/teacherRoutes";
import authRoutes from "./routes/authRoutes"; 
import kitabRoutes from "./routes/kitabRoutes"; 
import articleRoutes from "./routes/articleRoutes";
import galleryRoutes from "./routes/galleryRoutes";
import divisionRoutes from "./routes/divisionRoutes";
import memberRoutes from "./routes/memberRoutes";
import highlightRoutes from "./routes/highlightRoutes";
import notificationRoutes from "./routes/notificationRoutes";

const app = express();
const PORT: number = parseInt(process.env.PORT ?? "3001", 10);
const isProd = process.env.NODE_ENV === "production";

// Wajib di balik Nginx/reverse proxy agar req.protocol terbaca "https"
app.set("trust proxy", 1);

// ==============================
// MIDDLEWARE & SECURITY
// ==============================
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" } // Biar gambar di /uploads bisa diakses frontend
})); 
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// KONFIGURASI CORS (Domain Production + Capacitor + Semua Localhost HTTP/HTTPS)
const allowedOrigins = [
  "https://anfalirboyo.id",
  "https://www.anfalirboyo.id",
  "https://api.anfalirboyo.id",
  "https://admin.anfalirboyo.id",
  "https://app.anfalirboyo.id",
  "http://192.168.0.107:5173",
  "http://localhost",
  "https://localhost",
  "capacitor://localhost",
  "http://capacitor://localhost"
];

// Mencocokkan http://localhost, https://localhost, http://127.0.0.1, https://127.0.0.1 dengan port opsional
const localhostRegex = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;

app.use(cors({
  origin: (origin, callback) => {
    // Izinkan request tanpa origin (Postman/curl/native mobile) atau saat mode development
    if (!origin || !isProd) return callback(null, true);

    if (allowedOrigins.includes(origin) || localhostRegex.test(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS Policy: Access Denied for origin ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Tangani preflight OPTIONS untuk semua route secara eksplisit
app.options("*", cors());

// Folder upload (otomatis melayani /uploads/gallery/namafile.jpg & /uploads/namafile.pdf)
app.use("/uploads", express.static(path.join(process.cwd(), "public/uploads"), {
  maxAge: isProd ? "1d" : "0" 
}));

// ==============================
// ROUTES
// ==============================

app.get("/", (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "🚀 Anfal Irboyo API is Centralized & Online",
    environment: isProd ? "Production" : "Development"
  });
});

app.use("/api", authRoutes); 
app.use("/api/highlights", highlightRoutes);

// Rute Proteksi
app.use("/api/students", requireAuth, studentRoutes);
app.use("/api/teachers", requireAuth, teacherRoutes);
app.use("/api/articles", requireAuth, articleRoutes); 
app.use("/api/divisions", requireAuth, divisionRoutes);
app.use("/api/members", requireAuth, memberRoutes);

// Grouping V1 API
app.use("/api/v1/istigosah-books", kitabRoutes); 
app.use("/api/v1/notifications", notificationRoutes);
app.use("/api/v1", galleryRoutes); 

// ==============================
// 404 JSON HANDLER
// ==============================
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
  });
});

// ==============================
// GLOBAL ERROR HANDLER
// ==============================
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (!isProd) console.error("🔥 SERVER ERROR:", err.stack);

  if (
    err instanceof multer.MulterError ||
    err.message === "Hanya file gambar yang diperbolehkan!" ||
    err.message === "Hanya file PDF yang diperbolehkan!"
  ) {
    return res.status(400).json({
      success: false,
      message: err.code === "LIMIT_FILE_SIZE" ? "Ukuran file maksimal 10MB" : err.message,
    });
  }
  
  res.status(err.status || 500).json({ 
    success: false,
    message: isProd ? "Something went wrong" : err.message,
    error: isProd ? undefined : err.stack 
  });
});

// ==============================
// START SERVER AFTER DB INIT
// ==============================
initializeDatabase()
  .then(() => {
    app.listen(PORT, "0.0.0.0", () => {
      console.log("\n" + "=".repeat(40));
      console.log("🚀 SYSTEM ONLINE & READY TO SERVE");
      console.log(`📡 PORT   : ${PORT}`);
      console.log(`🛡️  MODE   : ${isProd ? "PRODUCTION" : "DEVELOPMENT"}`);
      console.log("=".repeat(40));
      console.log("💡 Sentuhan tepat, hasil mantap. Mari kita gaskeun!");
    });
  })
  .catch((err) => {
    console.error("❌ Database Connection Failed:", err);
    process.exit(1);
  });