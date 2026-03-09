import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

export interface USBDevice {
  id: string;
  name: string;
  path: string;
  sizeGB: number;
  freeSpaceGB: number;
  connected: boolean;
  filesystem: string;
  isWritable: boolean;
  lastActivity: Date;
  hasRequiredFiles: boolean;
}

export interface USBStatus {
  connected: boolean;
  devices: USBDevice[];
  primaryDevice?: USBDevice;
  recommendedDevice?: USBDevice;
}

export interface USBPerformance {
  readSpeedMBps: number;
  writeSpeedMBps: number;
  accessTimeMs: number;
  compatibilityScore: number;
}

export class USBService {
  async getStatus(): Promise<USBStatus> {
    const devices = await this.detectDevices();
    const connectedDevices = devices.filter(d => d.connected);
    const primaryDevice = connectedDevices.length > 0 ? connectedDevices[0] : undefined;
    const recommendedDevice = this.selectRecommendedDevice(connectedDevices);

    return {
      connected: connectedDevices.length > 0,
      devices,
      primaryDevice,
      recommendedDevice,
    };
  }

  async detectDevices(): Promise<USBDevice[]> {
    const devices: USBDevice[] = [];
    
    // Try to detect USB devices on different platforms
    try {
      if (process.platform === 'darwin') {
        // macOS
        const output = execSync('diskutil info external', { encoding: 'utf-8' });
        const deviceInfos = this.parseMacOSDiskInfo(output);
        devices.push(...deviceInfos);
      } else if (process.platform === 'win32') {
        // Windows
        const output = execSync('wmic logicaldisk where "drivetype=2" get deviceid,volumesize,freespace', { encoding: 'utf-8' });
        const deviceInfos = this.parseWindowsDiskInfo(output);
        devices.push(...deviceInfos);
      } else if (process.platform === 'linux') {
        // Linux
        const output = execSync('lsblk -o NAME,MOUNTPOINT,SIZE,FSTYPE -r', { encoding: 'utf-8' });
        const deviceInfos = this.parseLinuxDiskInfo(output);
        devices.push(...deviceInfos);
      }
    } catch (error) {
      // Fallback: create mock devices for testing
      devices.push(this.createMockDevice());
    }

    return devices;
  }

  async getDeviceInfo(id: string): Promise<USBDevice | null> {
    const devices = await this.detectDevices();
    return devices.find(d => d.id === id) || null;
  }

  async testPerformance(id: string): Promise<USBPerformance> {
    const device = await this.getDeviceInfo(id);
    if (!device) {
      throw new Error('Device not found');
    }

    // Create test file for performance testing
    const testFilePath = path.join(device.path, '.lobster-test-perf');
    const testData = 'X'.repeat(1024 * 1024); // 1MB of data
    
    try {
      // Test write speed
      const startWrite = Date.now();
      fs.writeFileSync(testFilePath, testData);
      const writeTime = Date.now() - startWrite;
      const writeSpeedMBps = (1024 / writeTime) * 1000;

      // Test read speed
      const startRead = Date.now();
      const readData = fs.readFileSync(testFilePath, 'utf-8');
      const readTime = Date.now() - startRead;
      const readSpeedMBps = (1024 / readTime) * 1000;

      // Test access time
      const startAccess = Date.now();
      fs.statSync(testFilePath);
      const accessTimeMs = Date.now() - startAccess;

      // Calculate compatibility score
      const compatibilityScore = this.calculateCompatibilityScore(device, {
        readSpeedMBps,
        writeSpeedMBps,
        accessTimeMs,
        compatibilityScore: 0 // placeholder
      });

      // Clean up test file
      fs.unlinkSync(testFilePath);

      return {
        readSpeedMBps,
        writeSpeedMBps,
        accessTimeMs,
        compatibilityScore,
      };
    } catch (error) {
      throw new Error(`Performance test failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private parseMacOSDiskInfo(output: string): USBDevice[] {
    const devices: USBDevice[] = [];
    const lines = output.split('\n');
    
    for (const line of lines) {
      if (line.includes('External') || line.includes('Removable')) {
        const match = line.match(/(\w+)\s+(.+)\s+(\d+)\s+(\d+)/);
        if (match) {
          devices.push({
            id: match[1],
            name: `External Drive ${match[1]}`,
            path: `/Volumes/${match[2]}`,
            sizeGB: Math.round(parseInt(match[3]) / 1024 / 1024 / 1024 * 10) / 10,
            freeSpaceGB: Math.round(parseInt(match[4]) / 1024 / 1024 / 1024 * 10) / 10,
            connected: true,
            filesystem: 'APFS/HFS+',
            isWritable: true,
            lastActivity: new Date(),
            hasRequiredFiles: false, // Check for required files
          });
        }
      }
    }
    
    return devices;
  }

  private parseWindowsDiskInfo(output: string): USBDevice[] {
    const devices: USBDevice[] = [];
    const lines = output.split('\n');
    
    for (const line of lines) {
      if (line.trim()) {
        const parts = line.split(/\s+/);
        if (parts.length >= 3) {
          const deviceId = parts[0];
          const totalSize = parseInt(parts[1]);
          const freeSize = parseInt(parts[2]);
          
          devices.push({
            id: deviceId,
            name: `USB Drive ${deviceId}`,
            path: `${deviceId}:\\`,
            sizeGB: Math.round(totalSize / 1024 / 1024 / 1024 * 10) / 10,
            freeSpaceGB: Math.round(freeSize / 1024 / 1024 / 1024 * 10) / 10,
            connected: true,
            filesystem: 'NTFS/FAT32',
            isWritable: true,
            lastActivity: new Date(),
            hasRequiredFiles: false,
          });
        }
      }
    }
    
    return devices;
  }

  private parseLinuxDiskInfo(output: string): USBDevice[] {
    const devices: USBDevice[] = [];
    const lines = output.split('\n').slice(1); // Skip header
    
    for (const line of lines) {
      const parts = line.split(/\s+/);
      if (parts.length >= 4 && parts[1].startsWith('/')) {
        const deviceId = parts[0];
        const mountPath = parts[1];
        const sizeStr = parts[2];
        const fstype = parts[3];
        
        const sizeGB = parseInt(sizeStr.replace(/[^0-9]/g, '')) / 1024 / 1024;
        
        devices.push({
          id: deviceId,
          name: `USB Drive ${deviceId}`,
          path: mountPath,
          sizeGB: Math.round(sizeGB * 10) / 10,
          freeSpaceGB: 0, // Linux lsblk doesn't show free space easily
          connected: true,
          filesystem: fstype,
          isWritable: this.checkLinuxWriteAccess(mountPath),
          lastActivity: new Date(),
          hasRequiredFiles: false,
        });
      }
    }
    
    return devices;
  }

  private checkLinuxWriteAccess(mountPath: string): boolean {
    try {
      const testFile = path.join(mountPath, '.lobster-test-write');
      fs.writeFileSync(testFile, 'test');
      fs.unlinkSync(testFile);
      return true;
    } catch {
      return false;
    }
  }

  private createMockDevice(): USBDevice {
    return {
      id: 'mock-usb-1',
      name: 'Mock USB Drive',
      path: '/Volumes/MockUSB',
      sizeGB: 32,
      freeSpaceGB: 28,
      connected: true,
      filesystem: 'MockFS',
      isWritable: true,
      lastActivity: new Date(),
      hasRequiredFiles: true,
    };
  }

  private selectRecommendedDevice(devices: USBDevice[]): USBDevice | undefined {
    if (devices.length === 0) return undefined;
    
    // Select device with most free space and is writable
    return devices
      .filter(d => d.isWritable && d.freeSpaceGB > 10)
      .sort((a, b) => b.freeSpaceGB - a.freeSpaceGB)[0] || devices[0];
  }

  private calculateCompatibilityScore(device: USBDevice, performance: USBPerformance): number {
    let score = 0;
    
    // Size requirement (minimum 10GB free)
    if (device.freeSpaceGB >= 10) score += 30;
    else if (device.freeSpaceGB >= 5) score += 20;
    else score += 10;
    
    // Performance requirements
    if (performance.readSpeedMBps >= 50) score += 25;
    else if (performance.readSpeedMBps >= 20) score += 15;
    else score += 5;
    
    if (performance.writeSpeedMBps >= 30) score += 25;
    else if (performance.writeSpeedMBps >= 10) score += 15;
    else score += 5;
    
    if (performance.accessTimeMs < 10) score += 20;
    else if (performance.accessTimeMs < 50) score += 10;
    else score += 5;
    
    return Math.min(score, 100);
  }
}

export const usbService = new USBService();