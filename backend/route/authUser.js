// route/authUser.js
import express from 'express';
import {
    register, login, logout,
    verifyOTP, resendOTP, checkAuth,
} from '../routeControllers/authController.js';
import { protectRoute } from '../middleware/protectRoute.js';

const router = express.Router();

router.post('/register',    register);
router.post('/login',       login);
router.post('/logout',      logout);
router.post('/verify-otp',  verifyOTP);
router.post('/resend-otp',  resendOTP);
router.get('/check',        protectRoute, checkAuth);  // used by authStore.initializeAuth()

export default router;