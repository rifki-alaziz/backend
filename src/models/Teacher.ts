export interface Teacher {
  id?: string;           // <--- Aku ganti jadi string biar akur sama database
  name: string;
  fatherName: string;
  birthDate: string;
  address: string;
  category: string;      // <--- subject aku ganti jadi category ya
  isPurna?: boolean;     // <--- tambahan baru buat status aktif/purna
  instagram?: string;
  whatsapp?: string;
  quotes?: string;
  photo?: string;
  notes?: string;
  createdAt?: string;
}