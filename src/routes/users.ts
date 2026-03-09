import { Router } from 'express';
import { 
  getProfile, 
  updateProfile, 
  changePassword, 
  getUsers, 
  getUserById, 
  updateUser, 
  deleteUser 
} from '../controllers/users';
import { authenticate } from '../middleware/auth';
import { authorize, Role } from '../middleware/rbac';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Profile routes
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);

// Admin routes (require admin role)
router.get('/', authorize({ roles: [Role.ADMIN], requireAll: false }), getUsers);
router.get('/:id', authorize({ roles: [Role.ADMIN], requireAll: false }), getUserById);
router.put('/:id', authorize({ roles: [Role.ADMIN], requireAll: false }), updateUser);
router.delete('/:id', authorize({ roles: [Role.ADMIN], requireAll: false }), deleteUser);

export const userRoutes = router;