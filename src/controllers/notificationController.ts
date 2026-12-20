import { Request, Response } from "express";
import * as db from "../config/initDB"; // Sesuaikan dengan nama file koneksi DB di folder src/config/

// Helper untuk dipanggil dari galleryController saat foto berhasil ditambahkan
export const createNotification = async (
  title: string,
  message: string,
  type: string = "gallery",
  link: string = "/gallery"
): Promise<void> => {
  await db.query(
    "INSERT INTO notifications (title, message, type, link) VALUES (?, ?, ?, ?)",
    [title, message, type, link]
  );
};

// GET /api/v1/notifications
export const getNotifications = async (req: Request, res: Response) => {
  try {
    const [rows] = (await db.query(
        "SELECT id, title, message, type, link, is_read, created_at FROM notifications ORDER BY created_at DESC LIMIT 20",
        []
    )) as unknown as [unknown[], unknown];

    return res.status(200).json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Error getNotifications:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal mengambil data notifikasi",
    });
  }
};

// PATCH /api/v1/notifications/read-all
export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    await db.query(
      "UPDATE notifications SET is_read = TRUE WHERE is_read = FALSE",
      []
    );

    return res.status(200).json({
      success: true,
      message: "Semua notifikasi ditandai sudah dibaca",
    });
  } catch (error) {
    console.error("Error markAllAsRead:", error);
    return res.status(500).json({
      success: false,
      message: "Gagal memperbarui status notifikasi",
    });
  }
};