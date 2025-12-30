import { RowDataPacket, ResultSetHeader } from 'mysql2';
// 👇 Kita panggil 'db' sesuai config kamu yang tadi
import { db } from '../config/db'; 

export interface IKitab extends RowDataPacket {
  id: number;
  title: string;
  description: string;
  cover: string;
  link: string;
  created_at?: Date;
  updated_at?: Date;
}

// 👇 INI DIA KUNCINYA SAYANG: Ada kata 'export' di depannya!
export const KitabModel = {
  
  // Ambil semua data
  findAll: async (): Promise<IKitab[]> => {
    const [rows] = await db.query<IKitab[]>('SELECT * FROM kitabs ORDER BY created_at DESC');
    return rows;
  },

  // Ambil satu data by ID
  findById: async (id: number): Promise<IKitab | null> => {
    const [rows] = await db.query<IKitab[]>('SELECT * FROM kitabs WHERE id = ?', [id]);
    return rows.length > 0 ? rows[0] : null;
  },

  // Tambah data baru (Create)
  create: async (data: { title: string; description: string; cover: string; link: string }): Promise<number> => {
    const [result] = await db.query<ResultSetHeader>(
      'INSERT INTO kitabs (title, description, cover, link) VALUES (?, ?, ?, ?)',
      [data.title, data.description, data.cover, data.link]
    );
    return result.insertId;
  },

  // Update data
  update: async (id: number, data: { title: string; description: string; cover: string; link: string }): Promise<boolean> => {
    const [result] = await db.query<ResultSetHeader>(
      'UPDATE kitabs SET title = ?, description = ?, cover = ?, link = ? WHERE id = ?',
      [data.title, data.description, data.cover, data.link, id]
    );
    return result.affectedRows > 0;
  },

  // Hapus data
  delete: async (id: number): Promise<boolean> => {
    const [result] = await db.query<ResultSetHeader>('DELETE FROM kitabs WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
};