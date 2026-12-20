import { Router, Request, Response } from "express";
import { requireAuth } from "../middleware/auth";
import { pool } from "../config/initDB"; // <-- Kita ambil 'pool' di sini

const router = Router();

// ==========================================
// RUTE PUBLIK (Untuk Slider di Homepage)
// ==========================================
router.get("/", async (req: Request, res: Response) => {
  try {
    // Gunakan pool.query untuk memanggil data
    const [rows] = await pool.query("SELECT * FROM highlights ORDER BY id DESC");
    
    // Langsung kirim array-nya ke frontend
    res.json(rows);
  } catch (error) {
    console.error("Error GET Highlights:", error);
    res.status(500).json({ success: false, message: "Gagal mengambil data" });
  }
});

// ==========================================
// RUTE PRIVATE (Hanya untuk Admin / CMS)
// ==========================================

// Tambah Data Baru
router.post("/", requireAuth, async (req: Request, res: Response) => {
  try {
    const { title, date, image } = req.body;
    
    // Gunakan pool.query untuk insert
    await pool.query(
      "INSERT INTO highlights (title, date, image) VALUES (?, ?, ?)",
      [title, date, image]
    );
    
    res.status(201).json({ 
      success: true, 
      message: "Highlight berhasil ditambahkan" 
    });
  } catch (error) {
    console.error("Error POST Highlight:", error);
    res.status(500).json({ success: false, message: "Gagal menyimpan data" });
  }
});

// Hapus Data
router.delete("/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    // Gunakan pool.query untuk delete
    await pool.query("DELETE FROM highlights WHERE id = ?", [id]);
    
    res.json({ success: true, message: `Highlight berhasil dihapus` });
  } catch (error) {
    console.error("Error DELETE Highlight:", error);
    res.status(500).json({ success: false, message: "Gagal menghapus data" });
  }
});

export default router;