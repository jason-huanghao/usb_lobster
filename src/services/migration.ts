import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

export interface MigrationOptions {
usbPath: string;
includeSettings: boolean;
includeData: boolean;
  includeModels: boolean;
  importSettings?: boolean;
  importData?: boolean;
  importModels?: boolean;
}

export interface MigrationResult {
  success: boolean;
  exportedFiles: string[];
  totalSizeMB: number;
  durationMs: number;
  errors: string[];
}

export interface MigrationStatus {
  lastMigration?: Date;
  totalMigrations: number;
  successfulMigrations: number;
  failedMigrations: number;
  lastMigrationStatus: 'success' | 'failed' | 'none';
}

export class MigrationService {
  async exportToUSB(options: MigrationOptions): Promise<MigrationResult> {
    const startTime = Date.now();
    const errors: string[] = [];
    const exportedFiles: string[] = [];
    let totalSizeMB = 0;

    try {
      // Validate USB path
      if (!fs.existsSync(options.usbPath)) {
        throw new Error('USB path does not exist');
      }

      const usbDataPath = path.join(options.usbPath, 'lobster-data');
      fs.mkdirSync(usbDataPath, { recursive: true });

      if (options.includeSettings) {
        const settingsResult = await this.exportSettings(usbDataPath);
        exportedFiles.push(...settingsResult.files);
        totalSizeMB += settingsResult.sizeMB;
        errors.push(...settingsResult.errors);
      }

      if (options.includeData) {
        const dataResult = await this.exportData(usbDataPath);
        exportedFiles.push(...dataResult.files);
        totalSizeMB += dataResult.sizeMB;
        errors.push(...dataResult.errors);
      }

      if (options.includeModels) {
        const modelsResult = await this.exportModels(usbDataPath);
        exportedFiles.push(...modelsResult.files);
        totalSizeMB += modelsResult.sizeMB;
        errors.push(...modelsResult.errors);
      }

      // Create manifest
      await this.createManifest(usbDataPath, {
        exportTime: new Date(),
        options,
        exportedFiles,
        totalSizeMB,
      });

      const durationMs = Date.now() - startTime;

      return {
        success: errors.length === 0,
        exportedFiles,
        totalSizeMB,
        durationMs,
        errors,
      };
    } catch (error) {
      const durationMs = Date.now() - startTime;
      return {
        success: false,
        exportedFiles,
        totalSizeMB,
        durationMs,
        errors: [...errors, error instanceof Error ? error.message : 'Unknown error'],
      };
    }
  }

  async importFromUSB(options: MigrationOptions): Promise<MigrationResult> {
    const startTime = Date.now();
    const errors: string[] = [];
    const importedFiles: string[] = [];
    let totalSizeMB = 0;

    try {
      // Validate USB path
      if (!fs.existsSync(options.usbPath)) {
        throw new Error('USB path does not exist');
      }

      const usbDataPath = path.join(options.usbPath, 'lobster-data');
      if (!fs.existsSync(usbDataPath)) {
        throw new Error('Lobster data directory not found on USB');
      }

      const manifest = await this.readManifest(usbDataPath);
      if (!manifest) {
        throw new Error('Manifest file not found');
      }

      if (options.importSettings) {
        const settingsResult = await this.importSettings(usbDataPath, manifest);
        importedFiles.push(...settingsResult.files);
        totalSizeMB += settingsResult.sizeMB;
        errors.push(...settingsResult.errors);
      }

      if (options.importData) {
        const dataResult = await this.importData(usbDataPath, manifest);
        importedFiles.push(...dataResult.files);
        totalSizeMB += dataResult.sizeMB;
        errors.push(...dataResult.errors);
      }

      if (options.importModels) {
        const modelsResult = await this.importModels(usbDataPath, manifest);
        importedFiles.push(...modelsResult.files);
        totalSizeMB += modelsResult.sizeMB;
        errors.push(...modelsResult.errors);
      }

      const durationMs = Date.now() - startTime;

      return {
        success: errors.length === 0,
        exportedFiles: importedFiles, // Using exportedFiles field for compatibility
        totalSizeMB,
        durationMs,
        errors,
      };
    } catch (error) {
      const durationMs = Date.now() - startTime;
      return {
        success: false,
        exportedFiles: importedFiles,
        totalSizeMB,
        durationMs,
        errors: [...errors, error instanceof Error ? error.message : 'Unknown error'],
      };
    }
  }

  async syncData(options: { direction: 'host-to-usb' | 'usb-to-host' | 'bidirectional'; usbPath: string }): Promise<MigrationResult> {
    const startTime = Date.now();
    const errors: string[] = [];
    const syncedFiles: string[] = [];
    let totalSizeMB = 0;

    try {
      const usbDataPath = path.join(options.usbPath, 'lobster-data');
      const hostDataPath = path.join(process.cwd(), 'data');

      // Ensure directories exist
      fs.mkdirSync(usbDataPath, { recursive: true });
      fs.mkdirSync(hostDataPath, { recursive: true });

      if (options.direction === 'host-to-usb' || options.direction === 'bidirectional') {
        const hostToUSB = await this.syncDirectories(hostDataPath, usbDataPath);
        syncedFiles.push(...hostToUSB.files);
        totalSizeMB += hostToUSB.sizeMB;
        errors.push(...hostToUSB.errors);
      }

      if (options.direction === 'usb-to-host' || options.direction === 'bidirectional') {
        const usbToHost = await this.syncDirectories(usbDataPath, hostDataPath);
        syncedFiles.push(...usbToHost.files);
        totalSizeMB += usbToHost.sizeMB;
        errors.push(...usbToHost.errors);
      }

      const durationMs = Date.now() - startTime;

      return {
        success: errors.length === 0,
        exportedFiles: syncedFiles,
        totalSizeMB,
        durationMs,
        errors,
      };
    } catch (error) {
      const durationMs = Date.now() - startTime;
      return {
        success: false,
        exportedFiles: syncedFiles,
        totalSizeMB,
        durationMs,
        errors: [...errors, error instanceof Error ? error.message : 'Unknown error'],
      };
    }
  }

  async getMigrationStatus(): Promise<MigrationStatus> {
    // In a real implementation, this would read from a database or log file
    return {
      totalMigrations: 0,
      successfulMigrations: 0,
      failedMigrations: 0,
      lastMigrationStatus: 'none',
    };
  }

  private async exportSettings(usbDataPath: string): Promise<{ files: string[]; sizeMB: number; errors: string[] }> {
    const files: string[] = [];
    const errors: string[] = [];
    let sizeMB = 0;

    try {
      const settingsPath = path.join(process.cwd(), 'config.json');
      if (fs.existsSync(settingsPath)) {
        const settingsDest = path.join(usbDataPath, 'config.json');
        fs.copyFileSync(settingsPath, settingsDest);
        const stats = fs.statSync(settingsDest);
        sizeMB += stats.size / 1024 / 1024;
        files.push('config.json');
      }
    } catch (error) {
      errors.push(`Settings export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return { files, sizeMB, errors };
  }

  private async exportData(usbDataPath: string): Promise<{ files: string[]; sizeMB: number; errors: string[] }> {
    const files: string[] = [];
    const errors: string[] = [];
    let sizeMB = 0;

    try {
      const dataPath = path.join(process.cwd(), 'data');
      if (fs.existsSync(dataPath)) {
        const dataDest = path.join(usbDataPath, 'data');
        fs.cpSync(dataPath, dataDest, { recursive: true });
        const stats = fs.statSync(dataDest);
        sizeMB += stats.size / 1024 / 1024;
        files.push('data/');
      }
    } catch (error) {
      errors.push(`Data export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return { files, sizeMB, errors };
  }

  private async exportModels(usbDataPath: string): Promise<{ files: string[]; sizeMB: number; errors: string[] }> {
    const files: string[] = [];
    const errors: string[] = [];
    let sizeMB = 0;

    try {
      const modelsPath = path.join(process.cwd(), 'models');
      if (fs.existsSync(modelsPath)) {
        const modelsDest = path.join(usbDataPath, 'models');
        fs.cpSync(modelsPath, modelsDest, { recursive: true });
        const stats = fs.statSync(modelsDest);
        sizeMB += stats.size / 1024 / 1024;
        files.push('models/');
      }
    } catch (error) {
      errors.push(`Models export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return { files, sizeMB, errors };
  }

  private async importSettings(usbDataPath: string, manifest: any): Promise<{ files: string[]; sizeMB: number; errors: string[] }> {
    const files: string[] = [];
    const errors: string[] = [];
    let sizeMB = 0;

    try {
      const settingsPath = path.join(usbDataPath, 'config.json');
      if (fs.existsSync(settingsPath)) {
        const settingsDest = path.join(process.cwd(), 'config.json');
        fs.copyFileSync(settingsPath, settingsDest);
        const stats = fs.statSync(settingsDest);
        sizeMB += stats.size / 1024 / 1024;
        files.push('config.json');
      }
    } catch (error) {
      errors.push(`Settings import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return { files, sizeMB, errors };
  }

  private async importData(usbDataPath: string, manifest: any): Promise<{ files: string[]; sizeMB: number; errors: string[] }> {
    const files: string[] = [];
    const errors: string[] = [];
    let sizeMB = 0;

    try {
      const dataPath = path.join(usbDataPath, 'data');
      if (fs.existsSync(dataPath)) {
        const dataDest = path.join(process.cwd(), 'data');
        fs.cpSync(dataPath, dataDest, { recursive: true });
        const stats = fs.statSync(dataDest);
        sizeMB += stats.size / 1024 / 1024;
        files.push('data/');
      }
    } catch (error) {
      errors.push(`Data import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return { files, sizeMB, errors };
  }

  private async importModels(usbDataPath: string, manifest: any): Promise<{ files: string[]; sizeMB: number; errors: string[] }> {
    const files: string[] = [];
    const errors: string[] = [];
    let sizeMB = 0;

    try {
      const modelsPath = path.join(usbDataPath, 'models');
      if (fs.existsSync(modelsPath)) {
        const modelsDest = path.join(process.cwd(), 'models');
        fs.cpSync(modelsPath, modelsDest, { recursive: true });
        const stats = fs.statSync(modelsDest);
        sizeMB += stats.size / 1024 / 1024;
        files.push('models/');
      }
    } catch (error) {
      errors.push(`Models import failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return { files, sizeMB, errors };
  }

  private async syncDirectories(source: string, destination: string): Promise<{ files: string[]; sizeMB: number; errors: string[] }> {
    const files: string[] = [];
    const errors: string[] = [];
    let sizeMB = 0;

    try {
      // Simple sync: copy newer files from source to destination
      if (fs.existsSync(source)) {
        const stats = fs.statSync(source);
        sizeMB += stats.size / 1024 / 1024;
        
        // In a real implementation, this would use proper sync logic
        fs.cpSync(source, destination, { recursive: true });
        files.push(path.basename(source) + '/'); 
      }
    } catch (error) {
      errors.push(`Sync failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return { files, sizeMB, errors };
  }

  private async createManifest(usbDataPath: string, data: any): Promise<void> {
    const manifestPath = path.join(usbDataPath, 'manifest.json');
    fs.writeFileSync(manifestPath, JSON.stringify(data, null, 2));
  }

  private async readManifest(usbDataPath: string): Promise<any> {
    const manifestPath = path.join(usbDataPath, 'manifest.json');
    if (fs.existsSync(manifestPath)) {
      return JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
    }
    return null;
  }
}

export const migrationService = new MigrationService();