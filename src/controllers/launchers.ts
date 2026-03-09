import { Request, Response } from 'express';
import { launcherService } from '../services/launchers';

export const getLaunchers = async (req: Request, res: Response) => {
  try {
    const launchers = await launcherService.getAvailableLaunchers();
    res.json({
      success: true,
      data: launchers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get launchers',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const downloadLauncher = async (req: Request, res: Response) => {
  try {
    const { platform } = req.body;
    const result = await launcherService.downloadLauncher(platform);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to download launcher',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getLauncherInfo = async (req: Request, res: Response) => {
  try {
    const { platform } = req.params;
    const info = await launcherService.getLauncherInfo(platform);
    
    res.json({
      success: true,
      data: info
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get launcher info',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};