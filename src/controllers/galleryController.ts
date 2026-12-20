import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { GalleryModel } from '../models/Gallery';
import { CategoryModel } from '../models/Category';

// Helper untuk menghapus file fisik di VPS jika validasi atau database gagal
const cleanupUploadedFiles = async (files?: Express.Multer.File[]) => {
  if (!files || files.length === 0) return;
  await Promise.all(
    files.map((file) => fs.promises.unlink(file.path).catch(() => {}))
  );
};

// --- LOGIKA KATEGORI ---
export const getCategories = async (req: Request, res: Response) => {
  try {
    const data = await CategoryModel.findAll();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal ambil kategori', error });
  }
};

export const createCategory = async (req: Request, res: Response) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Nama kategori wajib diisi sayang.' });

    const result = await CategoryModel.create(name);
    res.status(201).json({ 
      success: true, 
      message: 'Kategori baru lahir!', 
      insertId: result.insertId 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal buat kategori', error });
  }
};

// --- LOGIKA GALERI ---
export const getGallery = async (req: Request, res: Response) => {
  try {
    const data = await GalleryModel.findAll();
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal ambil galeri', error });
  }
};

export const createGalleryItem = async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[] | undefined;

  try {
    const { image_url, category_id } = req.body;
    const parsedCatId = Number(category_id);

    if (!category_id || Number.isNaN(parsedCatId)) {
      await cleanupUploadedFiles(files);
      return res.status(400).json({ success: false, message: 'Kategori harus diisi dong.' });
    }

    // 1. Jika upload banyak file ke storage VPS (via FormData 'images')
    if (files && files.length > 0) {
      const baseUrl = `${req.protocol}://${req.get('host')}`;

      await Promise.all(
        files.map((file) => {
          const fileUrl = `${baseUrl}/uploads/gallery/${file.filename}`;
          return GalleryModel.create(fileUrl, parsedCatId);
        })
      );

      return res.status(201).json({
        success: true,
        message: `${files.length} foto berhasil disimpan ke kenangan.`,
      });
    }

    // 2. Fallback jika masih ada request lama yang mengirim JSON image_url
    if (image_url) {
      await GalleryModel.create(image_url, parsedCatId);
      return res.status(201).json({
        success: true,
        message: 'Foto berhasil disimpan ke kenangan.',
      });
    }

    return res.status(400).json({
      success: false,
      message: 'File gambar atau URL gambar harus ada dong.',
    });
  } catch (error) {
    await cleanupUploadedFiles(files);
    res.status(500).json({ success: false, message: 'Database error', error });
  }
};

// --- UPDATE KATEGORI FOTO ---
export const updateGalleryItem = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const parsedCatId = Number(req.body.category_id);

    if (Number.isNaN(id) || Number.isNaN(parsedCatId)) {
      return res.status(400).json({ success: false, message: 'ID foto atau kategori tidak valid.' });
    }

    const existing = await GalleryModel.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Foto tidak ditemukan.' });
    }

    await GalleryModel.updateCategory(id, parsedCatId);
    res.json({ success: true, message: 'Kategori foto berhasil diperbarui.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal memperbarui kategori foto', error });
  }
};

// --- HAPUS FOTO (DATABASE + FILE FISIK DI VPS) ---
export const deleteGalleryItem = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ success: false, message: 'ID foto tidak valid.' });
    }

    const existing = await GalleryModel.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Foto tidak ditemukan.' });
    }

    // Hapus file fisik di VPS jika URL berasal dari /uploads/gallery/
    if (existing.image_url && existing.image_url.includes('/uploads/gallery/')) {
      const cleanUrl = existing.image_url.split('?')[0];
      const filename = path.basename(cleanUrl);
      const filePath = path.join(__dirname, '../../public/uploads/gallery', filename);
      await fs.promises.unlink(filePath).catch(() => {});
    }

    await GalleryModel.delete(id);
    res.json({ success: true, message: 'Foto berhasil dihapus permanen.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Gagal menghapus foto', error });
  }
};