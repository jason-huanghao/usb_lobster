import { SystemDetectionService } from '../services/systemDetection';
import os from 'os';
import { execSync } from 'child_process';

// Mock os module
jest.mock('os');
jest.mock('child_process');

const mockOs = os as jest.Mocked<typeof os>;
const mockExecSync = execSync as jest.MockedFunction<typeof execSync>;

describe('SystemDetectionService', () => {
  let systemDetectionService: SystemDetectionService;

  beforeEach(() => {
    systemDetectionService = new SystemDetectionService();
    jest.clearAllMocks();
  });

  describe('getSystemInfo', () => {
    it('should return correct system information', async () => {
      // Mock OS data
      mockOs.platform.mockReturnValue('darwin');
      mockOs.arch.mockReturnValue('arm64');
      mockOs.totalmem.mockReturnValue(16 * 1024 * 1024 * 1024); // 16GB
      mockOs.freemem.mockReturnValue(8 * 1024 * 1024 * 1024); // 8GB
      mockOs.cpus.mockReturnValue([{ model: 'Apple M1' }]);
      mockExecSync.mockReturnValue('13.1');
      
      const systemInfo = await systemDetectionService.getSystemInfo();

      expect(systemInfo).toEqual({
        ramGB: 15.9,
        os: 'macOS 13.1',
        platform: 'darwin',
        arch: 'arm64',
        isArm: true,
        cpuCores: 1,
        nodeVersion: process.version,
        freeRAMGB: 7.9,
        totalRAMGB: 15.9,
      });
    });

    it('should handle Windows platform', async () => {
      mockOs.platform.mockReturnValue('win32');
      mockOs.arch.mockReturnValue('x64');
      mockOs.totalmem.mockReturnValue(8 * 1024 * 1024 * 1024); // 8GB
      mockOs.freemem.mockReturnValue(4 * 1024 * 1024 * 1024); // 4GB
      mockOs.cpus.mockReturnValue([{ model: 'Intel i7' }]);
      mockExecSync.mockReturnValue('10.0.19041');
      
      const systemInfo = await systemDetectionService.getSystemInfo();

      expect(systemInfo.os).toMatch(/Windows/);
      expect(systemInfo.arch).toBe('x64');
      expect(systemInfo.isArm).toBe(false);
    });

    it('should handle Linux platform', async () => {
      mockOs.platform.mockReturnValue('linux');
      mockOs.arch.mockReturnValue('x64');
      mockOs.totalmem.mockReturnValue(32 * 1024 * 1024 * 1024); // 32GB
      mockOs.freemem.mockReturnValue(16 * 1024 * 1024 * 1024); // 16GB
      mockOs.cpus.mockReturnValue([{ model: 'AMD Ryzen 9' }]);
      mockExecSync.mockImplementation(() => {
        throw new Error('Command not found');
      });
      
      const systemInfo = await systemDetectionService.getSystemInfo();

      expect(systemInfo.os).toBe('linux');
      expect(systemInfo.ramGB).toBe(31.9);
    });

    it('should calculate RAM correctly', async () => {
      mockOs.platform.mockReturnValue('darwin');
      mockOs.arch.mockReturnValue('arm64');
      mockOs.totalmem.mockReturnValue(8 * 1024 * 1024 * 1024); // 8GB
      mockOs.freemem.mockReturnValue(2 * 1024 * 1024 * 1024); // 2GB
      mockOs.cpus.mockReturnValue([]);
      mockExecSync.mockReturnValue('13.1');
      
      const systemInfo = await systemDetectionService.getSystemInfo();

      expect(systemInfo.ramGB).toBe(7.9);
      expect(systemInfo.totalRAMGB).toBe(7.9);
      expect(systemInfo.freeRAMGB).toBe(1.9);
    });
  });

  describe('detectOptimalMode', () => {
    it('should recommend local mode for >=10GB RAM', () => {
      const systemInfo = {
        ramGB: 12,
        platform: 'darwin' as const,
        arch: 'arm64' as const,
        isArm: true,
        cpuCores: 8,
        nodeVersion: 'v18.0.0',
        freeRAMGB: 10,
        totalRAMGB: 12,
      };

      const mode = systemDetectionService.detectOptimalMode(systemInfo);
      expect(mode).toBe('local');
    });

    it('should recommend hybrid mode for 8-10GB RAM', () => {
      const systemInfo = {
        ramGB: 8,
        platform: 'darwin' as const,
        arch: 'arm64' as const,
        isArm: true,
        cpuCores: 8,
        nodeVersion: 'v18.0.0',
        freeRAMGB: 6,
        totalRAMGB: 8,
      };

      const mode = systemDetectionService.detectOptimalMode(systemInfo);
      expect(mode).toBe('hybrid');
    });

    it('should recommend cloud mode for <8GB RAM', () => {
      const systemInfo = {
        ramGB: 6,
        platform: 'darwin' as const,
        arch: 'arm64' as const,
        isArm: true,
        cpuCores: 4,
        nodeVersion: 'v18.0.0',
        freeRAMGB: 4,
        totalRAMGB: 6,
      };

      const mode = systemDetectionService.detectOptimalMode(systemInfo);
      expect(mode).toBe('cloud');
    });

    it('should handle exact boundary values', () => {
      let systemInfo = {
        ramGB: 10,
        platform: 'darwin' as const,
        arch: 'arm64' as const,
        isArm: true,
        cpuCores: 8,
        nodeVersion: 'v18.0.0',
        freeRAMGB: 8,
        totalRAMGB: 10,
      };
      expect(systemDetectionService.detectOptimalMode(systemInfo)).toBe('local');

      systemInfo = {
        ramGB: 8,
        platform: 'darwin' as const,
        arch: 'arm64' as const,
        isArm: true,
        cpuCores: 8,
        nodeVersion: 'v18.0.0',
        freeRAMGB: 6,
        totalRAMGB: 8,
      };
      expect(systemDetectionService.detectOptimalMode(systemInfo)).toBe('hybrid');

      systemInfo = {
        ramGB: 7.9,
        platform: 'darwin' as const,
        arch: 'arm64' as const,
        isArm: true,
        cpuCores: 4,
        nodeVersion: 'v18.0.0',
        freeRAMGB: 5,
        totalRAMGB: 7.9,
      };
      expect(systemDetectionService.detectOptimalMode(systemInfo)).toBe('cloud');
    });
  });

  describe('getRecommendations', () => {
    it('should provide local mode recommendations', () => {
      const mode = 'local';
      const systemInfo = {
        ramGB: 12,
        platform: 'darwin' as const,
        arch: 'arm64' as const,
        isArm: true,
        cpuCores: 8,
        nodeVersion: 'v18.0.0',
        freeRAMGB: 10,
        totalRAMGB: 12,
      };

      const recommendations = systemDetectionService.getRecommendations(mode, systemInfo);

      expect(recommendations).toContain('All features available locally');
      expect(recommendations).toContain('Best performance and privacy');
      expect(recommendations).toContain('No internet connection required');
      expect(recommendations).toContain('Apple Silicon optimized');
    });

    it('should provide hybrid mode recommendations', () => {
      const mode = 'hybrid';
      const systemInfo = {
        ramGB: 8,
        platform: 'darwin' as const,
        arch: 'arm64' as const,
        isArm: true,
        cpuCores: 4,
        nodeVersion: 'v18.0.0',
        freeRAMGB: 6,
        totalRAMGB: 8,
      };

      const recommendations = systemDetectionService.getRecommendations(mode, systemInfo);

      expect(recommendations).toContain('Cloud-first with local fallback');
      expect(recommendations).toContain('Good balance of performance and flexibility');
      expect(recommendations).toContain('Automatic mode switching based on conditions');
    });

    it('should provide cloud mode recommendations', () => {
      const mode = 'cloud';
      const systemInfo = {
        ramGB: 6,
        platform: 'darwin' as const,
        arch: 'arm64' as const,
        isArm: true,
        cpuCores: 2,
        nodeVersion: 'v18.0.0',
        freeRAMGB: 4,
        totalRAMGB: 6,
      };

      const recommendations = systemDetectionService.getRecommendations(mode, systemInfo);

      expect(recommendations).toContain('Cloud-based execution');
      expect(recommendations).toContain('Minimal local resource usage');
      expect(recommendations).toContain('Requires stable internet connection');
    });
  });

  describe('getCapabilities', () => {
    it('should return correct capabilities for high RAM system', async () => {
      mockOs.platform.mockReturnValue('darwin');
      mockOs.arch.mockReturnValue('arm64');
      mockOs.totalmem.mockReturnValue(16 * 1024 * 1024 * 1024); // 16GB
      mockOs.freemem.mockReturnValue(12 * 1024 * 1024 * 1024); // 12GB
      mockOs.cpus.mockReturnValue([]);
      mockExecSync.mockReturnValue('13.1');
      
      const capabilities = await systemDetectionService.getCapabilities();

      expect(capabilities.canRunLocal).toBe(true);
      expect(capabilities.canRunHybrid).toBe(true);
      expect(capabilities.canRunCloud).toBe(true);
      expect(capabilities.recommendedMode).toBe('local');
    });

    it('should return correct limitations for low RAM system', async () => {
      mockOs.platform.mockReturnValue('linux');
      mockOs.arch.mockReturnValue('x64');
      mockOs.totalmem.mockReturnValue(4 * 1024 * 1024 * 1024); // 4GB
      mockOs.freemem.mockReturnValue(2 * 1024 * 1024 * 1024); // 2GB
      mockOs.cpus.mockReturnValue([]);
      mockExecSync.mockImplementation(() => {
        throw new Error('Command not found');
      });
      
      const capabilities = await systemDetectionService.getCapabilities();

      expect(capabilities.canRunLocal).toBe(false);
      expect(capabilities.canRunHybrid).toBe(false);
      expect(capabilities.canRunCloud).toBe(true);
      expect(capabilities.recommendedMode).toBe('cloud');
      expect(capabilities.limitations).toContain('Limited RAM for local execution');
    });

    it('should return Linux limitation for Linux platform', async () => {
      mockOs.platform.mockReturnValue('linux');
      mockOs.arch.mockReturnValue('x64');
      mockOs.totalmem.mockReturnValue(16 * 1024 * 1024 * 1024); // 16GB
      mockOs.freemem.mockReturnValue(12 * 1024 * 1024 * 1024); // 12GB
      mockOs.cpus.mockReturnValue([]);
      mockExecSync.mockImplementation(() => {
        throw new Error('Command not found');
      });
      
      const capabilities = await systemDetectionService.getCapabilities();

      expect(capabilities.limitations).toContain('Limited Linux support');
    });

    it('should return ARM Windows limitation for ARM Windows', async () => {
      mockOs.platform.mockReturnValue('win32');
      mockOs.arch.mockReturnValue('arm64');
      mockOs.totalmem.mockReturnValue(8 * 1024 * 1024 * 1024); // 8GB
      mockOs.freemem.mockReturnValue(6 * 1024 * 1024 * 1024); // 6GB
      mockOs.cpus.mockReturnValue([]);
      mockExecSync.mockReturnValue('10.0.19041');
      
      const capabilities = await systemDetectionService.getCapabilities();

      expect(capabilities.limitations).toContain('ARM Windows support limited');
    });
  });
});