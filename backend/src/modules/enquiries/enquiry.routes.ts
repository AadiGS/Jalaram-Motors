import { Router } from 'express';
import { enquiryController } from './enquiry.controller';

const router = Router();

// Public route - send enquiry (no authentication required)
router.post('/', enquiryController.sendEnquiry);

export default router;

