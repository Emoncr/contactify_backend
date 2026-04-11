import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { protect } from '../middlewares/auth.middleware';

const router = Router();

// Public routes for Google OAuth
router.get('/google', AuthController.googleLogin);
router.get('/google/callback', AuthController.googleCallback);

// Token refresh route
router.post('/refresh', AuthController.refresh);

// Protected routes
router.get('/me', protect, AuthController.getMe);
router.post('/logout', protect, AuthController.logout);

export default router;
