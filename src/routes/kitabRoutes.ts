import { Router } from 'express';
import { 
  getKitabs, 
  getKitabById, 
  createKitab, 
  updateKitab, 
  deleteKitab 
} from '../controllers/kitabController';

// Middleware auth kamu (asumsi dari struktur file)
// import { verifyToken } from '../middleware/auth'; 

const router = Router();

// Kalau mau diproteksi, tambahkan middleware auth sebelum controller
router.get('/', getKitabs);
router.get('/:id', getKitabById);
router.post('/', createKitab); // Nanti tambahin verifyToken di sini ya
router.put('/:id', updateKitab);
router.delete('/:id', deleteKitab);

export default router;