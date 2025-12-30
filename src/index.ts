import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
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

const app = express();
const PORT: number = parseInt(process.env.PORT ?? "3001", 10);
const isProd = process.env.NODE_ENV === "production";

// ==============================
// MIDDLEWARE & SECURITY
// ==============================
app.use(helmet()); 
app.use(express.json());
app.use(requestLogger);

// Ganti domain-kamu.com dengan domain asli kita nanti ya, Sayang.
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://api.anfallirboyo.id", 
  "https://www.api.anfallirboyo.id",
];

app.use(cors({
  origin: (origin, callback) => {
    // Di dev mode, kita kasih kebebasan. Di prod, kita ketat.
    if (!origin || !isProd) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("CORS Policy: Access Denied"));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

// Folder upload - Kasih cache dikit biar server nggak kerja bakti terus
app.use("/uploads", express.static("public/uploads", {
  maxAge: isProd ? "1d" : "0" 
}));

// ==============================
// ROUTES
// ==============================
app.use("/api", authRoutes);
app.use("/api/students", requireAuth, studentRoutes);
app.use("/api/teachers", requireAuth, teacherRoutes);
app.use("/api/articles", requireAuth, articleRoutes); 
app.use("/api/divisions", requireAuth, divisionRoutes);
app.use("/api/members", requireAuth, memberRoutes);

// Grouping V1 API
app.use("/api/v1/istigosah-books", kitabRoutes); 
app.use("/api/v1", galleryRoutes); 

// ==============================
// GLOBAL ERROR HANDLER
// ==============================
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (!isProd) console.error("🔥 SERVER ERROR:", err.stack);
  
  res.status(err.status || 500).json({ 
    success: false,
    message: isProd ? "Something went wrong" : err.message,
    // Jangan kasih liat stack trace di prod, bahaya kalau diintip orang lain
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