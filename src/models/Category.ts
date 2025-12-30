// 👇 Pake kurung kurawal { } ya sayang
import { db } from '../config/db'; 
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface Category extends RowDataPacket {
  id: number;
  name: string;
}

export class CategoryModel {
  static async findAll() {
    // Pastikan db.execute jalan (biasanya di mysql2 pake promise pool)
    const [rows] = await db.execute<Category[]>('SELECT * FROM categories ORDER BY name ASC');
    return rows;
  }

  static async create(name: string) {
    const [result] = await db.execute<ResultSetHeader>('INSERT INTO categories (name) VALUES (?)', [name]);
    return result;
  }
}