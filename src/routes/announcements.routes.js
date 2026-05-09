import { Router } from 'express';
import authenticate from '../middleware/auth.middleware.js';
import upload from '../middleware/upload.middleware.js';
import { validateCreateAnnouncement, validateUpdateAnnouncement } from '../validators/announcements.validator.js';
import {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcements.controller.js';

const router = Router();

router.get('/', getAnnouncements);
router.get('/:id', getAnnouncementById);
router.post('/', authenticate, upload.single('image'), validateCreateAnnouncement, createAnnouncement);
router.patch('/:id', authenticate, upload.single('image'), validateUpdateAnnouncement, updateAnnouncement);
router.delete('/:id', authenticate, deleteAnnouncement);

export default router;
