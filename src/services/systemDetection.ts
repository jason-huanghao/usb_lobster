import os from 'os';
import { execSync } from 'child_process';

export interface SystemInfo {
  ramGB: number;
  os: string;
  platform: 'darwin' | 'win32' | 'linux';
  arch: string;
  isArm: boolean;
  cpuCores: number;
  nodeVersion: string;
  freeRAMGB: number;
  totalRAMGB: number;
}

export interface SystemCapabilities {
  canRunLocal: boolean;
  canRunHybrid: boolean;
  canRunCloud: boolean;
  recommendedMode: 'local' | 'hybrid' | 'cloud';
  limitations: string[];
  recommendations: string[];
}

export class SystemDetectionService {
  async getSystemInfo(): Promise<SystemInfo> {
    const platform = os.platform();
    const arch = os.arch();
    const totalRamMB = Math.floor(os.totalmem() / 1024 / 1024);
    const freeRamMB = Math.floor(os.freemem() / 1024 / 1024);
    const cpuCores = os.cpus().length;
    const nodeVersion = process.version;
    const isArm = arch === 'arm64';

    let osName = platform;
    let osVersion = '';

    // Get detailed OS information
    if (platform === 'darwin') {
      try {
        osVersion = execSync('sw_vers -productVersion', { encoding: 'utf-8' }).trim();
        osName = `macOS ${osVersion}`;
      } catch (error) {
        // Fallback to basic platform name
      }
    } else if (platform === 'win32') {
      try {
        osVersion = execSync('ver', { encoding: 'utf-8' }).trim();
        osName = `Windows ${osVersion}`;
      } catch (error) {
        // Fallback to basic platform name
      }
    }

    return {
      ramGB: Math.round(totalRamMB / 1024 * 10) / 10,
      os: osName,
      platform,
      arch,
      isArm,
      cpuCores,
      nodeVersion,
      freeRAMGB: Math.round(freeRamMB / 1024 * 10) / 10,
      totalRAMGB: Math.round(totalRamMB / 1024 * 10) / 10,
    };
  }

  detectOptimalMode(systemInfo: SystemInfo): 'local' | 'hybrid' | 'cloud' {
    const { ramGB } = systemInfo;

    if (ramGB >= 10) {
      return 'local';
    } else if (ramGB >= 8) {
      return 'hybrid';
    } else {
      return 'cloud';
    }
  }

  getRecommendations(mode: 'local' | 'hybrid' | 'cloud', systemInfo: SystemInfo): string[] {
    const recommendations = [];

    switch (mode) {
      case 'local':
        recommendations.push('All features available locally');
        recommendations.push('Best performance and privacy');
        recommendations.push('No internet connection required');
        if (systemInfo.isArm) {
          recommendations.push('Apple Silicon optimized');
        }
        break;
      case 'hybrid':
        recommendations.push('Cloud-first with local fallback');
        recommendations.push('Good balance of performance and flexibility');
        recommendations.push('Automatic mode switching based on conditions');
        break;
      case 'cloud':
        recommendations.push('Cloud-based execution');
        recommendations.push('Minimal local resource usage');
        recommendations.push('Requires stable internet connection');
        break;
    }

    return recommendations;
  }

  async getCapabilities(): Promise<SystemCapabilities> {
    const systemInfo = await this.getSystemInfo();
    const mode = this.detectOptimalMode(systemInfo);

    return {
      canRunLocal: systemInfo.ramGB >= 8,
      canRunHybrid: systemInfo.ramGB >= 6,
      canRunCloud: true,
      recommendedMode: mode,
      limitations: this.getLimitations(systemInfo),
      recommendations: this.getRecommendations(mode, systemInfo),
    };
  }

  private getLimitations(systemInfo: SystemInfo): string[] {
    const limitations = [];

    if (systemInfo.ramGB < 6) {
      limitations.push('Limited RAM for local execution');
    }

    if (systemInfo.platform === 'linux') {
      limitations.push('Limited Linux support');
    }

    if (systemInfo.isArm && systemInfo.platform === 'win32') {
      limitations.push('ARM Windows support limited');
    }

    return limitations;
  }
}

export const systemDetectionService = new SystemDetectionService();