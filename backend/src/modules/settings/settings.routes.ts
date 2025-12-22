import { Router } from 'express';
import { settingsController } from './settings.controller';
import { carouselController } from './carousel.controller';
import { uploadController } from './upload.controller';
import { authenticate, authorize } from '../../common/middleware/auth';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Save to backend/media directory (at project root level)
    const uploadDir = path.join(process.cwd(), 'media');
    // Create media directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename: timestamp-originalname
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    cb(null, `${nameWithoutExt}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  },
});

const router = Router();

/**
 * @route   GET /api/settings
 * @desc    Get site settings
 * @access  Public
 */
router.get('/', settingsController.getSettings);

/**
 * @route   PUT /api/settings
 * @desc    Update site settings
 * @access  Admin only
 */
router.put('/', authenticate, authorize('SUPER_ADMIN', 'ADMIN'), settingsController.updateSettings);

/**
 * @route   POST /api/settings/upload
 * @desc    Upload a file (logo, image, etc.)
 * @access  Admin only
 */
router.post('/upload', authenticate, authorize('SUPER_ADMIN', 'ADMIN', 'USER'), upload.single('file'), uploadController.uploadFile);

// Carousel routes

/**
 * @route   GET /api/settings/carousel
 * @desc    Get all carousel images
 * @access  Public
 */
router.get('/carousel', carouselController.getAll);

/**
 * @route   GET /api/settings/carousel/:id
 * @desc    Get a single carousel image
 * @access  Public
 */
router.get('/carousel/:id', carouselController.getById);

/**
 * @route   POST /api/settings/carousel
 * @desc    Create a new carousel image
 * @access  Admin only
 */
router.post('/carousel', authenticate, authorize('SUPER_ADMIN', 'ADMIN', 'USER'), carouselController.create);

/**
 * @route   PUT /api/settings/carousel/:id
 * @desc    Update a carousel image
 * @access  Admin only
 */
router.put('/carousel/:id', authenticate, authorize('SUPER_ADMIN', 'ADMIN', 'USER'), carouselController.update);

/**
 * @route   DELETE /api/settings/carousel/:id
 * @desc    Delete a carousel image
 * @access  Admin only
 */
router.delete('/carousel/:id', authenticate, authorize('SUPER_ADMIN', 'ADMIN', 'USER'), carouselController.delete);

/**
 * @route   POST /api/settings/carousel/reorder
 * @desc    Reorder carousel images
 * @access  Admin only
 */
router.post('/carousel/reorder', authenticate, authorize('SUPER_ADMIN', 'ADMIN', 'USER'), carouselController.reorder);

export default router;

