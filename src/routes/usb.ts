import { Router } from 'express';
import { 
  getUSBStatus, 
  detectUSBDevices, 
  getUSBInfo,
  testUSBPerformance 
} from '../controllers/usb';

const router = Router();

// Get USB status and connection information
router.get('/status', getUSBStatus);

// Detect connected USB devices
router.get('/detect', detectUSBDevices);

// Get detailed USB device information
router.get('/info/:id', getUSBInfo);

// Test USB performance and compatibility
router.post('/test-performance', testUSBPerformance);


export const usbRoutes = router;