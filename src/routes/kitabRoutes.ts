import { Router, Request, Response } from 'express';
import { 
  getKitabs, 
  getKitabById, 
  createKitab, 
  updateKitab, 
  deleteKitab 
} from '../controllers/kitabController';
import { upload, uploadGallery } from '../middleware/upload';

// Middleware auth kamu (asumsi dari struktur file)
// import { verifyToken } from '../middleware/auth'; 

const router = Router();

// Endpoint Upload Cover Gambar & File PDF (Taruh di atas route /:id)
router.post('/upload/cover', uploadGallery.single('file'), (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: 'File gambar tidak ditemukan' });
  }
  const protocol = req.headers['x-forwarded-proto'] || req.protocol;
  const fileUrl = `${protocol}://${req.get('host')}/uploads/gallery/${req.file.filename}`;
  return res.json({ url: fileUrl });
});

router.post('/upload/pdf', upload.single('file'), (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ message: 'File PDF tidak ditemukan' });
  }
  const protocol = req.headers['x-forwarded-proto'] || req.protocol;
  const fileUrl = `${protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  return res.json({ url: fileUrl });
});

// Route CRUD Kitab
router.get('/', getKitabs);
router.get('/:id', getKitabById);
router.post('/', createKitab); // Nanti tambahin verifyToken di sini ya
router.put('/:id', updateKitab);
router.delete('/:id', deleteKitab);

export default router;