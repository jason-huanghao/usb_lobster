import { Request, Response } from 'express';
import { usbService } from '../services/usb';

export const getUSBStatus = async (req: Request, res: Response) => {
  try {
    const status = await usbService.getStatus();
    res.json({
      success: true,
      data: status
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get USB status',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const detectUSBDevices = async (req: Request, res: Response) => {
  try {
    const devices = await usbService.detectDevices();
    res.json({
      success: true,
      data: devices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to detect USB devices',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getUSBInfo = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const info = await usbService.getDeviceInfo(id);
    res.json({
      success: true,
      data: info
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get USB device info',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const testUSBPerformance = async (req: Request, res: Response) => {
  try {
    const { id } = req.body;
    const performance = await usbService.testPerformance(id);
    res.json({
      success: true,
      data: performance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to test USB performance',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};