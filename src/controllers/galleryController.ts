import { Request, Response } from 'express';
import { GalleryModel } from '../models/Gallery';
import { CategoryModel } from '../models/Category';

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
  try {
    const { image_url, category_id } = req.body;
    
    if (!image_url || !category_id) {
      return res.status(400).json({ message: 'URL Gambar dan Kategori harus ada dong.' });
    }

    await GalleryModel.create(image_url, category_id);
    res.status(201).json({ success: true, message: 'Foto berhasil disimpan ke kenangan.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Database error', error });
  }
};