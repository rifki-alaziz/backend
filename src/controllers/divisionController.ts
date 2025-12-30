import { Request, Response } from 'express';
import { DivisionModel } from '../models/Division';

export const getDivisions = async (req: Request, res: Response) => {
  try {
    const divisions = await DivisionModel.findAll();
    res.json(divisions);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data divisi', error });
  }
};

export const createDivision = async (req: Request, res: Response) => {
  try {
    const id = await DivisionModel.create(req.body);
    const newDivision = await DivisionModel.findById(id.toString());
    res.status(201).json(newDivision);
  } catch (error) {
    res.status(500).json({ message: 'Gagal membuat divisi', error });
  }
};

export const updateDivision = async (req: Request, res: Response) => {
  try {
    await DivisionModel.update(req.params.id, req.body);
    // Return data yang baru diupdate biar frontend langsung sync
    const updated = await DivisionModel.findById(req.params.id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Gagal update divisi', error });
  }
};

export const deleteDivision = async (req: Request, res: Response) => {
  try {
    await DivisionModel.delete(req.params.id);
    res.json({ message: 'Divisi berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal hapus divisi', error });
  }
};