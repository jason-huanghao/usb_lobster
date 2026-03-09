import { Router } from 'express';
import { 
  getLaunchers, 
  downloadLauncher, 
  getLauncherInfo 
} from '../controllers/launchers';

const router = Router();

// Get available launchers for different platforms
router.get('/', getLaunchers);

// Download specific launcher
router.post('/download', downloadLauncher);

// Get detailed information about a launcher
router.get('/:platform/info', getLauncherInfo);


export const launcherRoutes = router;