import { Router } from 'express';
import { 
  getGallery, 
  createGalleryItem, 
  getCategories, 
  createCategory 
} from '../controllers/galleryController';

// 👇 Ganti 'authenticate' jadi 'requireAuth' (sesuai file middleware kamu)
import { requireAuth } from '../middleware/auth'; 

const router = Router();

// Route Kategori
router.get('/categories', getCategories);
// 👇 Panggilnya pakai 'requireAuth'
router.post('/categories', requireAuth, createCategory); 

// Route Galeri
router.get('/gallery', getGallery);
// 👇 Panggilnya pakai 'requireAuth'
router.post('/gallery', requireAuth, createGalleryItem); 

export default router;