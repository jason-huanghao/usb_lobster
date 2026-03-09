import { Router } from 'express';
import { 
  exportToUSB, 
  importFromUSB, 
  syncData, 
  getMigrationStatus 
} from '../controllers/migration';

const router = Router();

// Export configuration and data to USB
router.post('/export', exportToUSB);

// Import configuration and data from USB
router.post('/import', importFromUSB);

// Synchronize data between host and USB
router.post('/sync', syncData);

// Get migration status and history
router.get('/status', getMigrationStatus);


export const migrationRoutes = router;