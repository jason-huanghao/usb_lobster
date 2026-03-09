const fs = require('fs').promises
const path = require('path')
const { exec } = require('child_process')
const { promisify } = require('util')

const execAsync = promisify(exec)

class MigrationManager {
  constructor() {
    this.migrationHistory = []
    this.isMigrating = false
    this.supportedFormats = ['json', 'png', 'jpg', 'jpeg', 'js', 'css', 'html', 'txt']
    this.maxFileSize = 100 * 1024 * 1024 // 100MB
  }

  async exportToUSB(usbPath, options = {}) {
    if (this.isMigrating) {
      throw new Error('Migration already in progress')
    }

    this.isMigrating = true
    const startTime = Date.now()
    
    try {
      const migrationId = this.generateMigrationId()
      const exportPath = path.join(usbPath, 'migrations', migrationId)
      
      await fs.mkdir(exportPath, { recursive: true })
      
      const filesToExport = await this.collectHostFiles(options)
      const validatedFiles = this.validateFiles(filesToExport)
      const results = await this.copyFiles(validatedFiles, exportPath)
      
      const manifest = {
        id: migrationId,
        timestamp: new Date().toISOString(),
        direction: 'host→usb',
        sourcePath: process.cwd(),
        destinationPath: exportPath,
        totalFiles: results.length,
        totalSize: results.reduce((sum, file) => sum + file.size, 0),
        files: results,
        options: options,
        status: 'completed'
      }
      
      await fs.writeFile(
        path.join(exportPath, 'manifest.json'),
        JSON.stringify(manifest, null, 2)
      )
      
      this.logMigration(manifest)
      
      return {
        success: true,
        migrationId,
        message: `Exported ${results.length} files to USB`,
        details: manifest
      }
      
    } catch (error) {
      const errorResult = {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }
      this.logMigration(errorResult)
      throw error
    } finally {
      this.isMigrating = false
    }
  }

  async importFromUSB(usbPath, migrationId, options = {}) {
    if (this.isMigrating) {
      throw new Error('Migration already in progress')
    }

    this.isMigrating = true
    const startTime = Date.now()
    
    try {
      const migrationsPath = path.join(usbPath, 'migrations')
      
      try {
        await fs.access(migrationsPath)
      } catch (error) {
        throw new Error('No migrations found on USB drive')
      }
      
      const targetMigration = migrationId 
        ? await this.getMigrationById(migrationsPath, migrationId)
        : await this.getLatestMigration(migrationsPath)
      
      if (!targetMigration) {
        throw new Error('No valid migration found')
      }
      
      const validatedFiles = await this.validateMigrationFiles(targetMigration)
      
      if (options.backup) {
        await this.createHostBackup(options)
      }
      
      const results = await this.copyFiles(validatedFiles, process.cwd(), {
        overwrite: options.overwrite || false,
        skipExisting: options.skipExisting || false
      })
      
      const manifest = {
        id: this.generateMigrationId(),
        timestamp: new Date().toISOString(),
        direction: 'usb→host',
        sourcePath: targetMigration.sourcePath,
        destinationPath: process.cwd(),
        sourceMigrationId: targetMigration.id,
        totalFiles: results.length,
        totalSize: results.reduce((sum, file) => sum + file.size, 0),
        files: results,
        options: options,
        status: 'completed'
      }
      
      await this.saveMigrationManifest(manifest)
      this.logMigration(manifest)
      
      return {
        success: true,
        migrationId: manifest.id,
        message: `Imported ${results.length} files from USB`,
        details: manifest
      }
      
    } catch (error) {
      const errorResult = {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }
      this.logMigration(errorResult)
      throw error
    } finally {
      this.isMigrating = false
    }
  }

  async sync(usbPath, options = {}) {
    if (this.isMigrating) {
      throw new Error('Migration already in progress')
    }

    this.isMigrating = true
    const startTime = Date.now()
    
    try {
      const syncId = this.generateMigrationId()
      const syncPath = path.join(process.cwd(), 'sync_history', syncId)
      
      await fs.mkdir(syncPath, { recursive: true })
      
      const hostChanges = await this.detectHostChanges(usbPath, options)
      const usbChanges = await this.detectUSBChanges(usbPath, options)
      const resolvedChanges = await this.resolveConflicts(hostChanges, usbChanges, options)
      
      const results = []
      
      for (const change of resolvedChanges) {
        try {
          const result = await this.applySyncChange(change, syncPath)
          results.push(result)
        } catch (error) {
          results.push({
            success: false,
            file: change.file,
            error: error.message,
            action: change.action
          })
        }
      }
      
      const manifest = {
        id: syncId,
        timestamp: new Date().toISOString(),
        direction: 'bidirectional',
        hostPath: process.cwd(),
        usbPath,
        totalChanges: results.length,
        successfulChanges: results.filter(r => r.success).length,
        failedChanges: results.filter(r => !r.success).length,
        changes: results,
        options: options,
        status: 'completed'
      }
      
      await fs.writeFile(
        path.join(syncPath, 'manifest.json'),
        JSON.stringify(manifest, null, 2)
      )
      
      this.logMigration(manifest)
      
      return {
        success: true,
        syncId,
        message: `Sync completed: ${results.filter(r => r.success).length}/${results.length} changes applied`,
        details: manifest
      }
      
    } catch (error) {
      const errorResult = {
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      }
      this.logMigration(errorResult)
      throw error
    } finally {
      this.isMigrating = false
    }
  }

  async collectHostFiles(options = {}) {
    const defaultPaths = [
      'config/',
      'data/',
      'settings.json',
      'preferences.json',
      'user-config.json'
    ]
    
    const paths = options.paths || defaultPaths
    const files = []
    
    for (const filePath of paths) {
      const fullPath = path.join(process.cwd(), filePath)
      
      if (await this.fileExists(fullPath)) {
        const stats = await fs.stat(fullPath)
        if (stats.isDirectory()) {
          const dirFiles = await this.collectDirectoryFiles(fullPath)
          files.push(...dirFiles)
        } else {
          files.push({
            source: fullPath,
            destination: filePath,
            size: stats.size,
            mtime: stats.mtime
          })
        }
      }
    }
    
    return files
  }

  async collectDirectoryFiles(dirPath) {
    const files = []
    const entries = await fs.readdir(dirPath, { withFileTypes: true })
    
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name)
      const stats = await fs.stat(fullPath)
      
      if (entry.isFile() && this.supportedFormats.includes(path.extname(fullPath).slice(1))) {
        files.push({
          source: fullPath,
          destination: path.relative(process.cwd(), fullPath),
          size: stats.size,
          mtime: stats.mtime
        })
      } else if (entry.isDirectory()) {
        const subFiles = await this.collectDirectoryFiles(fullPath)
        files.push(...subFiles)
      }
    }
    
    return files
  }

  validateFiles(files) {
    return files.filter(file => {
      if (file.size > this.maxFileSize) {
        console.warn(`Skipping large file: ${file.source} (${file.size} bytes)`)
        return false
      }
      return true
    })
  }

  async copyFiles(files, destination, options = {}) {
    const results = []
    
    for (const file of files) {
      try {
        const destPath = path.join(destination, file.destination)
        const destDir = path.dirname(destPath)
        
        await fs.mkdir(destDir, { recursive: true })
        
        if (await this.fileExists(destPath)) {
          if (options.skipExisting) {
            results.push({
              ...file,
              success: false,
              error: 'File already exists and skipExisting is true'
            })
            continue
          }
          
          if (!options.overwrite) {
            const timestamp = Date.now()
            const backupPath = `${destPath}.backup.${timestamp}`
            await fs.rename(destPath, backupPath)
            console.log(`Backed up existing file to: ${backupPath}`)
          }
        }
        
        await fs.copyFile(file.source, destPath)
        
        results.push({
          ...file,
          success: true,
          destination: destPath
        })
        
      } catch (error) {
        results.push({
          ...file,
          success: false,
          error: error.message
        })
      }
    }
    
    return results
  }

  generateMigrationId() {
    return `migration_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  async logMigration(manifest) {
    this.migrationHistory.push(manifest)
    
    try {
      await fs.appendFile(
        'migration_history.log',
        `${JSON.stringify(manifest)}\n`
      )
    } catch (error) {
      console.error('Failed to log migration:', error)
    }
  }

  getMigrationHistory() {
    return [...this.migrationHistory]
  }

  async fileExists(filePath) {
    try {
      await fs.access(filePath)
      return true
    } catch {
      return false
    }
  }

  async getMigrationById(migrationsPath, migrationId) {
    const migrationPath = path.join(migrationsPath, migrationId, 'manifest.json')
    try {
      const manifest = JSON.parse(await fs.readFile(migrationPath, 'utf8'))
      return manifest
    } catch {
      return null
    }
  }

  async getLatestMigration(migrationsPath) {
    const migrations = await fs.readdir(migrationsPath)
    const migrationDirs = []
    
    for (const dir of migrations) {
      if (dir.startsWith('.')) continue
      try {
        const fullPath = path.join(migrationsPath, dir)
        const stats = await fs.stat(fullPath)
        if (stats.isDirectory()) {
          migrationDirs.push(dir)
        }
      } catch (error) {
        // Skip directories that can't be accessed
      }
    }
    
    if (migrationDirs.length === 0) {
      return null
    }
    
    const latestMigration = migrationDirs.sort((a, b) => 
      new Date(b) - new Date(a)
    )[0]
    
    return await this.getMigrationById(migrationsPath, latestMigration)
  }

  async validateMigrationFiles(migration) {
    const validFiles = []
    
    for (const file of migration.files) {
      if (await this.fileExists(file.source)) {
        validFiles.push(file)
      } else {
        console.warn(`Migration file not found: ${file.source}`)
      }
    }
    
    return validFiles
  }

  async createHostBackup(options = {}) {
    const backupPath = path.join(process.cwd(), 'backups', `host_backup_${Date.now()}`)
    await fs.mkdir(backupPath, { recursive: true })
    
    const filesToBackup = await this.collectHostFiles()
    await this.copyFiles(filesToBackup, backupPath)
    
    return backupPath
  }

  async detectHostChanges(usbPath, options = {}) {
    const changes = []
    const hostFiles = await this.collectHostFiles(options)
    
    return hostFiles.map(file => ({
      file: file.destination,
      action: 'update',
      source: 'host',
      timestamp: file.mtime
    }))
  }

  async detectUSBChanges(usbPath, options = {}) {
    const changes = []
    const migrationsPath = path.join(usbPath, 'migrations')
    
    try {
      const latestMigration = await this.getLatestMigration(migrationsPath)
      if (latestMigration) {
        latestMigration.files.forEach(file => {
          changes.push({
            file: file.destination,
            action: 'update',
            source: 'usb',
            timestamp: new Date(file.timestamp)
          })
        })
      }
    } catch (error) {
      console.warn('Could not detect USB changes:', error)
    }
    
    return changes
  }

  async resolveConflicts(hostChanges, usbChanges, options = {}) {
    const resolved = []
    const allChanges = [...hostChanges, ...usbChanges]
    
    const fileGroups = allChanges.reduce((groups, change) => {
      if (!groups[change.file]) {
        groups[change.file] = []
      }
      groups[change.file].push(change)
      return groups
    }, {})
    
    for (const [file, changes] of Object.entries(fileGroups)) {
      if (changes.length > 1) {
        resolved.push({
          file,
          action: options.overwrite ? 'overwrite_host' : 'overwrite_usb',
          source: options.overwrite ? 'host' : 'usb',
          conflictResolution: options.overwrite ? 'Host preference' : 'USB preference'
        })
      } else {
        resolved.push(changes[0])
      }
    }
    
    return resolved
  }

  async applySyncChange(change, syncPath) {
    const { file, action, source } = change
    
    switch (action) {
      case 'overwrite_host':
        const usbFile = path.join(process.cwd(), 'config', file)
        const hostFile = path.join(process.cwd(), file)
        await fs.copyFile(usbFile, hostFile)
        break
        
      case 'overwrite_usb':
        const hostFile2 = path.join(process.cwd(), file)
        const usbFile2 = path.join(process.cwd(), 'config', file)
        await fs.copyFile(hostFile2, usbFile2)
        break
        
      default:
        throw new Error(`Unknown sync action: ${action}`)
    }
    
    return {
      file,
      success: true,
      action,
      source,
      appliedAt: new Date().toISOString()
    }
  }

  async saveMigrationManifest(manifest) {
    const manifestPath = path.join(process.cwd(), 'migration_manifests')
    await fs.mkdir(manifestPath, { recursive: true })
    await fs.writeFile(
      path.join(manifestPath, `${manifest.id}.json`),
      JSON.stringify(manifest, null, 2)
    )
  }
}

module.exports = MigrationManager
