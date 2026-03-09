import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

export interface Launcher {
platform: string;
name: string;
displayName: string;
description: string;
sizeMB: number;
downloadUrl: string;
fileName: string;
installInstructions: string[];
systemRequirements: {
os: string[];
arch: string[];
ramMB: number;
};
features: string[];
status: 'available' | 'downloading' | 'installed' | 'error';
  installPath?: string;
  isInstalled?: boolean;
}

export interface LauncherInfo {
  platform: string;
  details: Launcher;
  isInstalled: boolean;
  lastUpdated?: Date;
  downloadProgress?: number;
}

export class LauncherService {
  private launchers: Launcher[] = [
    {
      platform: 'macos',
      name: '启动龙虾.app',
      displayName: '启动龙虾 (macOS)',
      description: 'macOS 原生应用启动器，支持 Apple Silicon 和 Intel',
      sizeMB: 4.2,
      downloadUrl: 'https://github.com/lobster/launcher/releases/download/v1.0/启动龙虾.app.zip',
      fileName: '启动龙虾.app.zip',
      installInstructions: [
        '下载压缩包',
        '解压到 Applications 文件夹',
        '双击启动即可使用',
        '如遇 Gatekeeper 阻拦：右键 → 打开'
      ],
      systemRequirements: {
        os: ['macOS 13+', 'macOS 14+'],
        arch: ['arm64', 'x64'],
        ramMB: 2048
      },
      features: [
        '原生 macOS 体验',
        'Apple Silicon 优化',
        '自动系统检测',
        '智能部署模式',
        'USB 设备管理'
      ],
      status: 'available'
    },
    {
      platform: 'windows',
      name: '启动龙虾.vbs',
      displayName: '启动龙虾 (Windows)',
      description: 'Windows 脚本启动器，支持 Windows 10/11',
      sizeMB: 0.002,
      downloadUrl: 'https://github.com/lobster/launcher/releases/download/v1.0/启动龙虾.vbs',
      fileName: '启动龙虾.vbs',
      installInstructions: [
        '下载 VBS 脚本文件',
        '双击运行即可',
        '无需管理员权限',
        '支持命令行参数'
      ],
      systemRequirements: {
        os: ['Windows 10', 'Windows 11'],
        arch: ['x64'],
        ramMB: 1024
      },
      features: [
        'Windows 脚本支持',
        '无控制台窗口',
        '自动系统检测',
        'USB 设备管理',
        '命令行界面'
      ],
      status: 'available'
    },
    {
      platform: 'linux',
      name: '启动龙虾.sh',
      displayName: '启动龙虾 (Linux)',
      description: 'Linux Shell 启动器，支持主流发行版',
      sizeMB: 0.001,
      downloadUrl: 'https://github.com/lobster/launcher/releases/download/v1.0/启动龙虾.sh',
      fileName: '启动龙虾.sh',
      installInstructions: [
        '下载 Shell 脚本',
        '添加执行权限: chmod +x 启动龙虾.sh',
        './启动龙虾.sh 运行',
        '或双击运行（需要文件关联）'
      ],
      systemRequirements: {
        os: ['Ubuntu 20.04+', 'Debian 11+', 'Fedora 36+', 'CentOS 8+'],
        arch: ['x64', 'arm64'],
        ramMB: 1024
      },
      features: [
        '跨 Linux 发行版',
        'Shell 脚本支持',
        '系统检测',
        'USB 设备管理',
        '命令行界面'
      ],
      status: 'available'
    }
  ];

  async getAvailableLaunchers(): Promise<Launcher[]> {
    // Check which launchers are already installed
    for (const launcher of this.launchers) {
      launcher.isInstalled = await this.checkIfInstalled(launcher);
    }
    return this.launchers;
  }

  async downloadLauncher(platform: string): Promise<{ success: boolean; downloadUrl: string; sizeMB: number; installPath?: string }> {
    const launcher = this.launchers.find(l => l.platform === platform);
    if (!launcher) {
      throw new Error(`Launcher for platform ${platform} not found`);
    }

    try {
      const downloadDir = path.join(process.cwd(), 'downloads');
      fs.mkdirSync(downloadDir, { recursive: true });

      const filePath = path.join(downloadDir, launcher.fileName);
      
      // In a real implementation, this would use actual download functionality
      // For now, we'll just create a placeholder file
      fs.writeFileSync(filePath, 'Mock launcher content');
      
      launcher.installPath = filePath;
      launcher.status = 'installed';

      return {
        success: true,
        downloadUrl: launcher.downloadUrl,
        sizeMB: launcher.sizeMB,
        installPath: filePath
      };
    } catch (error) {
      launcher.status = 'error';
      throw new Error(`Download failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async getLauncherInfo(platform: string): Promise<LauncherInfo> {
    const launcher = this.launchers.find(l => l.platform === platform);
    if (!launcher) {
      throw new Error(`Launcher for platform ${platform} not found`);
    }

    const isInstalled = await this.checkIfInstalled(launcher);
    const lastUpdated = await this.getLastUpdated(launcher);

    return {
      platform,
      details: launcher,
      isInstalled,
      lastUpdated,
    };
  }

  private async checkIfInstalled(launcher: Launcher): Promise<boolean> {
    try {
      if (process.platform === 'darwin' && launcher.platform === 'macos') {
        // Check if app exists in Applications
        const appPath = path.join('/Applications', launcher.name);
        return fs.existsSync(appPath);
      } else if (process.platform === 'win32' && launcher.platform === 'windows') {
        // Check if script exists
        const scriptPath = path.join(process.cwd(), launcher.name);
        return fs.existsSync(scriptPath);
      } else if (process.platform === 'linux' && launcher.platform === 'linux') {
        // Check if script exists
        const scriptPath = path.join(process.cwd(), launcher.name);
        return fs.existsSync(scriptPath);
      }
    } catch (error) {
      // If any error occurs, assume not installed
    }
    return false;
  }

  private async getLastUpdated(launcher: Launcher): Promise<Date | undefined> {
    try {
      if (launcher.installPath) {
        const stats = fs.statSync(launcher.installPath);
        return stats.mtime;
      }
    } catch (error) {
      // If any error occurs, return undefined
    }
    return undefined;
  }

  async installLauncher(platform: string): Promise<{ success: boolean; message: string; installPath?: string }> {
    const launcher = this.launchers.find(l => l.platform === platform);
    if (!launcher) {
      throw new Error(`Launcher for platform ${platform} not found`);
    }

    try {
      let installPath: string;

      if (process.platform === 'darwin' && launcher.platform === 'macos') {
        // macOS installation
        const sourcePath = launcher.installPath || path.join(process.cwd(), 'downloads', launcher.fileName);
        const targetPath = path.join('/Applications', launcher.name);
        
        if (fs.existsSync(sourcePath)) {
          fs.cpSync(sourcePath, targetPath, { recursive: true });
          installPath = targetPath;
        } else {
          throw new Error('Source file not found');
        }
      } else {
        // Windows/Linux installation
        const sourcePath = launcher.installPath || path.join(process.cwd(), 'downloads', launcher.fileName);
        const targetPath = path.join(process.cwd(), launcher.name);
        
        if (fs.existsSync(sourcePath)) {
          fs.copyFileSync(sourcePath, targetPath);
          
          // Make script executable for Linux
          if (process.platform === 'linux') {
            execSync(`chmod +x "${targetPath}"`);
          }
          
          installPath = targetPath;
        } else {
          throw new Error('Source file not found');
        }
      }

      launcher.status = 'installed';
      launcher.installPath = installPath;

      return {
        success: true,
        message: `${launcher.displayName} installed successfully`,
        installPath
      };
    } catch (error) {
      launcher.status = 'error';
      return {
        success: false,
        message: `Installation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }

  async uninstallLauncher(platform: string): Promise<{ success: boolean; message: string }> {
    const launcher = this.launchers.find(l => l.platform === platform);
    if (!launcher) {
      throw new Error(`Launcher for platform ${platform} not found`);
    }

    try {
      if (launcher.installPath) {
        if (process.platform === 'darwin' && launcher.platform === 'macos') {
          // Remove app from Applications
          const appPath = path.join('/Applications', launcher.name);
          if (fs.existsSync(appPath)) {
            fs.rmSync(appPath, { recursive: true, force: true });
          }
        } else {
          // Remove script file
          if (fs.existsSync(launcher.installPath)) {
            fs.unlinkSync(launcher.installPath);
          }
        }

        launcher.status = 'available';
        launcher.installPath = undefined;

        return {
          success: true,
          message: `${launcher.displayName} uninstalled successfully`
        };
      } else {
        return {
          success: false,
          message: 'Launcher is not installed'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: `Uninstallation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      };
    }
  }
}

export const launcherService = new LauncherService();