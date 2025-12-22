import { Router } from 'express';
import { flagController } from './flag.controller';
import { authenticate, authorize } from '../../common/middleware/auth';

const router = Router();

// Public routes - no authentication required for reading flags
router.get('/', flagController.getAllFlags);
router.get('/active', flagController.getAllFlags);
router.get('/:id', flagController.getFlagById);

// Admin routes - require authentication for modifying flags
router.post('/', authenticate, authorize('SUPER_ADMIN', 'ADMIN', 'USER'), flagController.createFlag);
router.put('/:id', authenticate, authorize('SUPER_ADMIN', 'ADMIN', 'USER'), flagController.updateFlag);
router.delete('/:id', authenticate, authorize('SUPER_ADMIN', 'ADMIN', 'USER'), flagController.deleteFlag);

export default router;
