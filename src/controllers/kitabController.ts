import { Request, Response } from 'express';
// 👇 Perhatikan kurung kurawal {} ini ya Sayang, ini obat error tadi
import { KitabModel } from '../models/Kitab'; 

export const getKitabs = async (req: Request, res: Response) => {
  try {
    const kitabs = await KitabModel.findAll();
    res.json(kitabs);
  } catch (error) {
    res.status(500).json({ message: 'Aduh, ada error saat ambil data kitab.', error });
  }
};

export const getKitabById = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const kitab = await KitabModel.findById(id);
    
    if (!kitab) {
      return res.status(404).json({ message: 'Kitab tidak ditemukan, Sayang.' });
    }
    
    res.json(kitab);
  } catch (error) {
    res.status(500).json({ message: 'Server error.', error });
  }
};

export const createKitab = async (req: Request, res: Response) => {
  try {
    const { title, description, cover, link } = req.body;
    
    // Validasi sederhana biar data nggak kosong melompong
    if (!title || !link) {
      return res.status(400).json({ message: 'Judul dan Link wajib diisi ya.' });
    }

    const newId = await KitabModel.create({ title, description, cover, link });
    res.status(201).json({ 
      message: 'Kitab berhasil disimpan!', 
      data: { id: newId, title, description, cover, link } 
    });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menyimpan kitab.', error });
  }
};

export const updateKitab = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const { title, description, cover, link } = req.body;

    const updated = await KitabModel.update(id, { title, description, cover, link });
    
    if (!updated) {
      return res.status(404).json({ message: 'Kitab tidak ditemukan atau tidak ada perubahan.' });
    }

    res.json({ message: 'Data kitab berhasil diperbarui.' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal update kitab.', error });
  }
};

export const deleteKitab = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);
    const deleted = await KitabModel.delete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Kitab tidak ditemukan.' });
    }

    res.json({ message: 'Kitab berhasil dihapus dari kenangan.' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus kitab.', error });
  }
};