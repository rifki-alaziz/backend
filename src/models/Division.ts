import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { db } from '../config/db'; // 👈 Perhatikan kurung kurawal & nama 'db'

export interface Division extends RowDataPacket {
  id: number;
  label: string;
  iconKey: string;
  color: string;
  bgColor: string;
}

export const DivisionModel = {
  findAll: async (): Promise<Division[]> => {
    // Pakai 'db' bukan 'pool'
    const [rows] = await db.query<Division[]>('SELECT * FROM divisions ORDER BY created_at DESC');
    return rows;
  },

  findById: async (id: string): Promise<Division | null> => {
    const [rows] = await db.query<Division[]>('SELECT * FROM divisions WHERE id = ?', [id]);
    return rows[0] || null;
  },

  create: async (data: Omit<Division, 'id'>): Promise<number> => {
    const { label, iconKey, color, bgColor } = data;
    const [result] = await db.execute<ResultSetHeader>(
      'INSERT INTO divisions (label, iconKey, color, bgColor) VALUES (?, ?, ?, ?)',
      [label, iconKey, color, bgColor]
    );
    return result.insertId;
  },

  update: async (id: string, data: Partial<Division>): Promise<void> => {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(data), id];
    
    if (fields.length > 0) {
      await db.execute(`UPDATE divisions SET ${fields} WHERE id = ?`, values);
    }
  },

  delete: async (id: string): Promise<void> => {
    await db.execute('DELETE FROM divisions WHERE id = ?', [id]);
  }
};