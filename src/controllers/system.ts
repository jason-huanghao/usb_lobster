import { Request, Response } from 'express';
import { systemDetectionService } from '../services/systemDetection';

export const getSystemInfo = async (req: Request, res: Response) => {
  try {
    const systemInfo = await systemDetectionService.getSystemInfo();
    res.json({
      success: true,
      data: systemInfo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get system information',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const detectDeploymentMode = async (req: Request, res: Response) => {
  try {
    const systemInfo = await systemDetectionService.getSystemInfo();
    const deploymentMode = systemDetectionService.detectOptimalMode(systemInfo);
    
    res.json({
      success: true,
      data: {
        systemInfo,
        deploymentMode,
        recommendations: systemDetectionService.getRecommendations(deploymentMode, systemInfo)
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to detect deployment mode',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

export const getSystemCapabilities = async (req: Request, res: Response) => {
  try {
    const capabilities = await systemDetectionService.getCapabilities();
    
    res.json({
      success: true,
      data: capabilities
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get system capabilities',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};