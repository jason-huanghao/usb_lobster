import { Router } from 'express';
import { 
  getSystemInfo, 
  detectDeploymentMode, 
  getSystemCapabilities 
} from '../controllers/system';

const router = Router();

// Get system information
router.get('/info', getSystemInfo);

// Detect optimal deployment mode based on system specs
router.get('/detect-mode', detectDeploymentMode);

// Get system capabilities and recommendations
router.get('/capabilities', getSystemCapabilities);


export const systemRoutes = router;