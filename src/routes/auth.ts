import { Router } from 'express';
import { register, login, logout, refreshToken } from '../controllers/auth';
import { registerValidation, loginValidation, refreshTokenValidation } from '../validators/auth';

const router = Router();

// Register endpoint
router.post('/register', registerValidation, register);

// Login endpoint
router.post('/login', loginValidation, login);

// Logout endpoint
router.post('/logout', logout);

// Refresh token endpoint
router.post('/refresh', refreshTokenValidation, refreshToken);

export const authRoutes = router;