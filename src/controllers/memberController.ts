import { Request, Response } from 'express';
import { MemberModel } from '../models/Member';

export const getMembers = async (req: Request, res: Response) => {
  try {
    const members = await MemberModel.findAll();
    res.json(members);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data member', error });
  }
};

export const createMember = async (req: Request, res: Response) => {
  try {
    const id = await MemberModel.create(req.body);
    // Kita kirim balik data lengkap + ID
    res.status(201).json({ id, ...req.body }); 
  } catch (error) {
    res.status(500).json({ message: 'Gagal menambah member', error });
  }
};

export const updateMember = async (req: Request, res: Response) => {
  try {
    await MemberModel.update(req.params.id, req.body);
    res.json({ id: req.params.id, ...req.body });
  } catch (error) {
    res.status(500).json({ message: 'Gagal update member', error });
  }
};

export const deleteMember = async (req: Request, res: Response) => {
  try {
    await MemberModel.delete(req.params.id);
    res.json({ message: 'Member berhasil dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal hapus member', error });
  }
};