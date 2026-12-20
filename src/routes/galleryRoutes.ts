import { Router } from 'express';
import { 
  getGallery, 
  createGalleryItem, 
  updateGalleryItem,
  deleteGalleryItem,
  getCategories, 
  createCategory 
} from '../controllers/galleryController';
import { requireAuth } from '../middleware/auth';
import { uploadGallery } from '../middleware/upload';

const router = Router();

// Route Kategori (Tetap)
router.get('/categories', getCategories);
router.post('/categories', requireAuth, createCategory);

// Route Galeri
router.get('/gallery', getGallery);
router.post(
  '/gallery', 
  requireAuth, 
  uploadGallery.array('images', 20), 
  createGalleryItem
);
router.put('/gallery/:id', requireAuth, updateGalleryItem);
router.delete('/gallery/:id', requireAuth, deleteGalleryItem);

export default router;