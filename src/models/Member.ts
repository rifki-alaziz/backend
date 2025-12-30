import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { db } from '../config/db'; // 👈 Sesuaikan dengan export kamu

export interface Member extends RowDataPacket {
  id: number;
  name: string;
  role: string;
  divisionId: number;
  photo?: string;
}

export const MemberModel = {
  findAll: async (): Promise<Member[]> => {
    const [rows] = await db.query<Member[]>('SELECT * FROM members ORDER BY created_at DESC');
    return rows;
  },

  create: async (data: Omit<Member, 'id'>): Promise<number> => {
    const { name, role, divisionId, photo } = data;
    const [result] = await db.execute<ResultSetHeader>(
      'INSERT INTO members (name, role, divisionId, photo) VALUES (?, ?, ?, ?)',
      [name, role, divisionId, photo || null]
    );
    return result.insertId;
  },

  update: async (id: string, data: Partial<Member>): Promise<void> => {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(data), id];

    if (fields.length > 0) {
      await db.execute(`UPDATE members SET ${fields} WHERE id = ?`, values);
    }
  },

  delete: async (id: string): Promise<void> => {
    await db.execute('DELETE FROM members WHERE id = ?', [id]);
  }
};