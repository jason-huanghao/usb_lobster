import { USBService, USBDevice, USBStatus, USBPerformance } from '../services/usb';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// Mock fs and child_process
jest.mock('fs');
jest.mock('child_process');

const mockFs = fs as jest.Mocked<typeof fs>;
const mockExecSync = execSync as jest.MockedFunction<typeof execSync>;

describe('USBService', () => {
  let usbService: USBService;

  beforeEach(() => {
    usbService = new USBService();
    jest.clearAllMocks();
  });

  describe('getStatus', () => {
    it('should return USB status with connected devices', async () => {
      mockFs.existsSync.mockReturnValue(true);
      mockFs.existsSync.mockImplementation((path: string) => {
        return path === '/Volumes/TestUSB' || path === '/Volumes/TestUSB/.lobster-test-perf';
      });
      mockFs.readFileSync.mockReturnValue('test data');
      mockFs.statSync.mockReturnValue({ mtime: new Date() } as any);

      // Mock USB detection
      jest.spyOn(usbService, 'detectDevices').mockResolvedValue([
        {
          id: 'test-usb-1',
          name: 'Test USB',
          path: '/Volumes/TestUSB',
          sizeGB: 32,
          freeSpaceGB: 28,
          connected: true,
          filesystem: 'APFS',
          isWritable: true,
          lastActivity: new Date(),
          hasRequiredFiles: true,
        }
      ]);

      const status = await usbService.getStatus();

      expect(status).toEqual({
        connected: true,
        devices: [
          {
            id: 'test-usb-1',
            name: 'Test USB',
            path: '/Volumes/TestUSB',
            sizeGB: 32,
            freeSpaceGB: 28,
            connected: true,
            filesystem: 'APFS',
            isWritable: true,
            lastActivity: expect.any(Date),
            hasRequiredFiles: true,
          }
        ],
        primaryDevice: expect.objectContaining({
          id: 'test-usb-1',
          name: 'Test USB'
        }),
        recommendedDevice: expect.objectContaining({
          id: 'test-usb-1',
          name: 'Test USB'
        })
      });
    });

    it('should return USB status with no connected devices', async () => {
      mockFs.existsSync.mockReturnValue(false);
      
      jest.spyOn(usbService, 'detectDevices').mockResolvedValue([]);

      const status = await usbService.getStatus();

      expect(status).toEqual({
        connected: false,
        devices: [],
        primaryDevice: undefined,
        recommendedDevice: undefined
      });
    });
  });

  describe('detectDevices', () => {
    describe('macOS detection', () => {
      it('should detect macOS USB devices', async () => {
        mockExecSync.mockReturnValue('   Device Identifier: disk4s1\n   Device Node: /dev/disk4s1\n   Total Size: 32 GB\n   Device Size: 32 GB\n   Volume Name: TestUSB\n   Mount Point: /Volumes/TestUSB\n   Filesystem: APFS\n');
        
        const devices = await usbService['detectDevices']();

        expect(devices).toHaveLength(1);
        expect(devices[0]).toEqual({
          id: 'disk4s1',
          name: 'External Drive disk4s1',
          path: '/Volumes/TestUSB',
          sizeGB: 32,
          freeSpaceGB: 32,
          connected: true,
          filesystem: 'APFS',
          isWritable: true,
          lastActivity: expect.any(Date),
          hasRequiredFiles: false,
        });
      });

      it('should handle no macOS devices', async () => {
        mockExecSync.mockReturnValue('No external devices found');
        
        const devices = await usbService['detectDevices']();

        expect(devices).toEqual([expect.objectContaining({
          id: 'mock-usb-1',
          name: 'Mock USB Drive'
        })]);
      });
    });

    describe('Windows detection', () => {
      beforeEach(() => {
        // Reset platform to Windows for Windows tests
        jest.doMock('child_process', () => ({
          execSync: jest.fn()
        }));
      });

      it('should detect Windows USB devices', async () => {
        mockExecSync.mockReturnValue('C:\\ 314572800 157286400\nE:\\ 64424509440 32212254720');
        
        const devices = await usbService['detectDevices']();

        expect(devices).toHaveLength(2);
        expect(devices[0]).toEqual({
          id: 'C:',
          name: 'USB Drive C:',
          path: 'C:\\',
          sizeGB: 300,
          freeSpaceGB: 150,
          connected: true,
          filesystem: 'NTFS/FAT32',
          isWritable: true,
          lastActivity: expect.any(Date),
          hasRequiredFiles: false,
        });
      });
    });

    describe('Linux detection', () => {
      beforeEach(() => {
        // Reset platform to Linux for Linux tests
        jest.doMock('child_process', () => ({
          execSync: jest.fn()
        }));
      });

      it('should detect Linux USB devices', async () => {
        mockExecSync.mockReturnValue('sda4 /mnt/usb 32G ext4\nsdb1 /media/usb 16G vfat\n');
        mockFs.existsSync.mockReturnValue(true);
        mockFs.writeFileSync.mockReturnValue(undefined);
        mockFs.unlinkSync.mockReturnValue(undefined);
        mockFs.statSync.mockReturnValue({ mtime: new Date() } as any);
        
        const devices = await usbService['detectDevices']();

        expect(devices).toHaveLength(2);
        expect(devices[0]).toEqual({
          id: 'sda4',
          name: 'USB Drive sda4',
          path: '/mnt/usb',
          sizeGB: 32,
          freeSpaceGB: 0,
          connected: true,
          filesystem: 'ext4',
          isWritable: true,
          lastActivity: expect.any(Date),
          hasRequiredFiles: false,
        });
      });

      it('should handle Linux write access check', async () => {
        mockExecSync.mockReturnValue('sda4 /mnt/usb 32G ext4\n');
        mockFs.existsSync.mockReturnValue(true);
        mockFs.writeFileSync.mockImplementation((filePath: string) => {
          if (filePath === '/mnt/usb/.lobster-test-write') {
            return;
          }
          throw new Error('Permission denied');
        });
        mockFs.unlinkSync.mockReturnValue(undefined);
        mockFs.statSync.mockReturnValue({ mtime: new Date() } as any);
        
        const devices = await usbService['detectDevices']();

        expect(devices[0].isWritable).toBe(false);
      });
    });
  });

  describe('getDeviceInfo', () => {
    it('should return device info by ID', async () => {
      const mockDevice = {
        id: 'test-usb-1',
        name: 'Test USB',
        path: '/Volumes/TestUSB',
        sizeGB: 32,
        freeSpaceGB: 28,
        connected: true,
        filesystem: 'APFS',
        isWritable: true,
        lastActivity: new Date(),
        hasRequiredFiles: true,
      };

      jest.spyOn(usbService, 'detectDevices').mockResolvedValue([mockDevice]);

      const deviceInfo = await usbService.getDeviceInfo('test-usb-1');

      expect(deviceInfo).toEqual(mockDevice);
    });

    it('should return null for non-existent device', async () => {
      jest.spyOn(usbService, 'detectDevices').mockResolvedValue([]);

      const deviceInfo = await usbService.getDeviceInfo('non-existent-id');

      expect(deviceInfo).toBeNull();
    });
  });

  describe('testPerformance', () => {
    it('should test USB performance successfully', async () => {
      mockFs.existsSync.mockReturnValue(true);
      mockFs.writeFileSync.mockReturnValue(undefined);
      mockFs.readFileSync.mockReturnValue('X'.repeat(1024 * 1024)); // 1MB test data
      mockFs.statSync.mockReturnValue({ mtime: new Date() } as any);
      mockFs.unlinkSync.mockReturnValue(undefined);

      const mockDevice = {
        id: 'test-usb-1',
        name: 'Test USB',
        path: '/Volumes/TestUSB',
        sizeGB: 32,
        freeSpaceGB: 28,
        connected: true,
        filesystem: 'APFS',
        isWritable: true,
        lastActivity: new Date(),
        hasRequiredFiles: true,
      };

      jest.spyOn(usbService, 'getDeviceInfo').mockResolvedValue(mockDevice);

      const performance = await usbService.testPerformance('test-usb-1');

      expect(performance).toEqual({
        readSpeedMBps: expect.any(Number),
        writeSpeedMBps: expect.any(Number),
        accessTimeMs: expect.any(Number),
        compatibilityScore: expect.any(Number)
      });

      expect(performance.readSpeedMBps).toBeGreaterThan(0);
      expect(performance.writeSpeedMBps).toBeGreaterThan(0);
      expect(performance.accessTimeMs).toBeGreaterThan(0);
      expect(performance.compatibilityScore).toBeGreaterThanOrEqual(0);
      expect(performance.compatibilityScore).toBeLessThanOrEqual(100);
    });

    it('should handle device not found', async () => {
      jest.spyOn(usbService, 'getDeviceInfo').mockResolvedValue(null);

      await expect(usbService.testPerformance('non-existent-id')).rejects.toThrow('Device not found');
    });

    it('should handle performance test failure', async () => {
      mockFs.existsSync.mockReturnValue(true);
      mockFs.writeFileSync.mockImplementation(() => {
        throw new Error('Disk full');
      });

      const mockDevice = {
        id: 'test-usb-1',
        name: 'Test USB',
        path: '/Volumes/TestUSB',
        sizeGB: 32,
        freeSpaceGB: 28,
        connected: true,
        filesystem: 'APFS',
        isWritable: true,
        lastActivity: new Date(),
        hasRequiredFiles: true,
      };

      jest.spyOn(usbService, 'getDeviceInfo').mockResolvedValue(mockDevice);

      await expect(usbService.testPerformance('test-usb-1')).rejects.toThrow('Performance test failed');
    });
  });

  describe('selectRecommendedDevice', () => {
    it('should select device with most free space', () => {
      const devices = [
        {
          id: 'usb-1',
          name: 'USB 1',
          path: '/Volumes/USB1',
          sizeGB: 32,
          freeSpaceGB: 28,
          connected: true,
          filesystem: 'APFS',
          isWritable: true,
          lastActivity: new Date(),
          hasRequiredFiles: true,
        },
        {
          id: 'usb-2',
          name: 'USB 2',
          path: '/Volumes/USB2',
          sizeGB: 64,
          freeSpaceGB: 50,
          connected: true,
          filesystem: 'APFS',
          isWritable: true,
          lastActivity: new Date(),
          hasRequiredFiles: true,
        }
      ];

      const recommended = usbService['selectRecommendedDevice'](devices);

      expect(recommended).toEqual(devices[1]); // Should select the one with 50GB free
    });

    it('should filter writable devices', () => {
      const devices = [
        {
          id: 'usb-1',
          name: 'USB 1',
          path: '/Volumes/USB1',
          sizeGB: 32,
          freeSpaceGB: 28,
          connected: true,
          filesystem: 'APFS',
          isWritable: false,
          lastActivity: new Date(),
          hasRequiredFiles: true,
        },
        {
          id: 'usb-2',
          name: 'USB 2',
          path: '/Volumes/USB2',
          sizeGB: 64,
          freeSpaceGB: 50,
          connected: true,
          filesystem: 'APFS',
          isWritable: true,
          lastActivity: new Date(),
          hasRequiredFiles: true,
        }
      ];

      const recommended = usbService['selectRecommendedDevice'](devices);

      expect(recommended).toEqual(devices[1]); // Should select the writable one
    });

    it('should return undefined for empty device list', () => {
      const recommended = usbService['selectRecommendedDevice']([]);
      expect(recommended).toBeUndefined();
    });

    it('should prefer device with >10GB free space', () => {
      const devices = [
        {
          id: 'usb-1',
          name: 'USB 1',
          path: '/Volumes/USB1',
          sizeGB: 32,
          freeSpaceGB: 8,
          connected: true,
          filesystem: 'APFS',
          isWritable: true,
          lastActivity: new Date(),
          hasRequiredFiles: true,
        },
        {
          id: 'usb-2',
          name: 'USB 2',
          path: '/Volumes/USB2',
          sizeGB: 64,
          freeSpaceGB: 12,
          connected: true,
          filesystem: 'APFS',
          isWritable: true,
          lastActivity: new Date(),
          hasRequiredFiles: true,
        }
      ];

      const recommended = usbService['selectRecommendedDevice'](devices);

      expect(recommended).toEqual(devices[1]); // Should select the one with 12GB free
    });
  });

  describe('calculateCompatibilityScore', () => {
    it('should calculate high score for good device', () => {
      const device = {
        id: 'usb-1',
        name: 'USB 1',
        path: '/Volumes/USB1',
        sizeGB: 32,
        freeSpaceGB: 20,
        connected: true,
        filesystem: 'APFS',
        isWritable: true,
        lastActivity: new Date(),
        hasRequiredFiles: true,
      };

      const performance = {
        readSpeedMBps: 100,
        writeSpeedMBps: 80,
        accessTimeMs: 5,
        compatibilityScore: 0,
      };

      const score = usbService['calculateCompatibilityScore'](device, performance);

      expect(score).toBeGreaterThan(80);
    });

    it('should calculate low score for poor device', () => {
      const device = {
        id: 'usb-1',
        name: 'USB 1',
        path: '/Volumes/USB1',
        sizeGB: 32,
        freeSpaceGB: 2,
        connected: true,
        filesystem: 'APFS',
        isWritable: true,
        lastActivity: new Date(),
        hasRequiredFiles: true,
      };

      const performance = {
        readSpeedMBps: 10,
        writeSpeedMBps: 5,
        accessTimeMs: 100,
        compatibilityScore: 0,
      };

      const score = usbService['calculateCompatibilityScore'](device, performance);

      expect(score).toBeLessThan(50);
    });

    it('should cap score at 100', () => {
      const device = {
        id: 'usb-1',
        name: 'USB 1',
        path: '/Volumes/USB1',
        sizeGB: 32,
        freeSpaceGB: 50,
        connected: true,
        filesystem: 'APFS',
        isWritable: true,
        lastActivity: new Date(),
        hasRequiredFiles: true,
      };

      const performance = {
        readSpeedMBps: 200,
        writeSpeedMBps: 150,
        accessTimeMs: 1,
        compatibilityScore: 0,
      };

      const score = usbService['calculateCompatibilityScore'](device, performance);

      expect(score).toBe(100);
    });
  });
});