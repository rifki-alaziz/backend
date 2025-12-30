// 👇 Ini juga dikurungin { }
import { db } from '../config/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface GalleryItem extends RowDataPacket {
  id: number;
  image_url: string;
  category_id: number;
  category_name?: string;
}

export class GalleryModel {
  static async findAll() {
    const sql = `
      SELECT g.id, g.image_url, g.created_at, c.name as category_name, c.id as category_id
      FROM gallery g
      LEFT JOIN categories c ON g.category_id = c.id
      ORDER BY g.created_at DESC
    `;
    const [rows] = await db.execute<GalleryItem[]>(sql);
    return rows;
  }

  static async create(imageUrl: string, categoryId: number) {
    const [result] = await db.execute<ResultSetHeader>(
      'INSERT INTO gallery (image_url, category_id) VALUES (?, ?)', 
      [imageUrl, categoryId]
    );
    return result;
  }
}