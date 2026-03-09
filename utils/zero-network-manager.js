const fs = require('fs').promises
const path = require('path')
const { exec } = require('child_process')
const { promisify } = require('util')

const execAsync = promisify(exec)

/**
 * Zero-Network Dependency Manager for Local Mode
 * Handles pre-installed dependencies on USB drives without requiring network access
 */
class ZeroNetworkManager {
  constructor() {
    this.localDependencies = new Map()
    this.usbPaths = []
    this.manifests = new Map()
    this.isInitialized = false
    this.dependencyCache = new Map()
    
    // Standard dependencies for local mode
    this.standardDependencies = {
      'node_modules': {
        'react': '^18.2.0',
        'react-dom': '^18.2.0',
        'express': '^4.18.2',
        'cors': '^2.8.5',
        'systeminformation': '^5.21.7',
        'usb-detection': '^1.5.2'
      },
      'binaries': {
        'node': 'node-v18.17.0-x64',
        'npm': 'npm-v9.6.7-x64'
      },
      'assets': {
        'fonts': 'Inter, Roboto, system-ui',
        'icons': 'Font Awesome 6.0',
        'images': 'Lobster launcher assets'
      }
    }
  }

  /**
   * Initialize zero-network mode
   */
  async initialize(usbPaths = []) {
    if (this.isInitialized) return true

    try {
      this.usbPaths = usbPaths
      await this.scanUSBDependencies()
      await this.buildDependencyCache()
      await this.validateDependencies()
      
      this.isInitialized = true
      console.log('Zero-network mode initialized successfully')
      return true
    } catch (error) {
      console.error('Failed to initialize zero-network mode:', error)
      return false
    }
  }

  /**
   * Scan USB drives for pre-installed dependencies
   */
  async scanUSBDependencies() {
    const scanResults = []
    
    for (const usbPath of this.usbPaths) {
      try {
        const dependencies = await this.scanUSBPath(usbPath)
        if (dependencies.hasDependencies) {
          this.manifests.set(usbPath, dependencies)
          scanResults.push({
            path: usbPath,
            dependencies: dependencies.totalDependencies,
            size: dependencies.totalSize
          })
          console.log(`Found dependencies on ${usbPath}: ${dependencies.totalDependencies} items`)
        }
      } catch (error) {
        console.warn(`Failed to scan USB path ${usbPath}:`, error.message)
      }
    }
    
    return scanResults
  }

  /**
   * Scan specific USB path for dependencies
   */
  async scanUSBPath(usbPath) {
    const dependencies = {
      hasDependencies: false,
      totalDependencies: 0,
      totalSize: 0,
      node_modules: [],
      binaries: [],
      assets: [],
      manifest: null
    }

    try {
      // Check for dependency manifest
      const manifestPath = path.join(usbPath, 'dependencies', 'manifest.json')
      const manifestExists = await this.fileExists(manifestPath)
      
      if (manifestExists) {
        const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'))
        dependencies.manifest = manifest
        dependencies.hasDependencies = true
      }

      // Scan node_modules directory
      const nodeModulesPath = path.join(usbPath, 'dependencies', 'node_modules')
      if (await this.fileExists(nodeModulesPath)) {
        const npmPackages = await this.scanNodeModules(nodeModulesPath)
        dependencies.node_modules = npmPackages
        dependencies.totalDependencies += npmPackages.length
      }

      // Scan binaries directory
      const binariesPath = path.join(usbPath, 'dependencies', 'binaries')
      if (await this.fileExists(binariesPath)) {
        const binaryFiles = await this.scanBinaries(binariesPath)
        dependencies.binaries = binaryFiles
        dependencies.totalDependencies += binaryFiles.length
      }

      // Scan assets directory
      const assetsPath = path.join(usbPath, 'dependencies', 'assets')
      if (await this.fileExists(assetsPath)) {
        const assetFiles = await this.scanAssets(assetsPath)
        dependencies.assets = assetFiles
        dependencies.totalDependencies += assetFiles.length
      }

      // Calculate total size
      dependencies.totalSize = await this.calculateTotalSize(usbPath, 'dependencies')

    } catch (error) {
      console.warn(`Error scanning USB path ${usbPath}:`, error.message)
    }

    return dependencies
  }

  /**
   * Scan node_modules directory for packages
   */
  async scanNodeModules(nodeModulesPath) {
    const packages = []
    const entries = await fs.readdir(nodeModulesPath, { withFileTypes: true })

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const packagePath = path.join(nodeModulesPath, entry.name)
        const packageJsonPath = path.join(packagePath, 'package.json')
        
        try {
          if (await this.fileExists(packageJsonPath)) {
            const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'))
            const size = await this.getDirectorySize(packagePath)
            
            packages.push({
              name: packageJson.name,
              version: packageJson.version,
              description: packageJson.description,
              size: size,
              path: packagePath,
              isValid: true
            })
          }
        } catch (error) {
          console.warn(`Invalid package ${entry.name}:`, error.message)
        }
      }
    }

    return packages
  }

  /**
   * Scan binaries directory for executables
   */
  async scanBinaries(binariesPath) {
    const binaries = []
    const entries = await fs.readdir(binariesPath, { withFileTypes: true })

    for (const entry of entries) {
      if (entry.isFile()) {
        const filePath = path.join(binariesPath, entry.name)
        const stats = await fs.stat(filePath)
        
        binaries.push({
          name: entry.name,
          size: stats.size,
          path: filePath,
          executable: this.isExecutable(entry.name),
          isValid: true
        })
      }
    }

    return binaries
  }

  /**
   * Scan assets directory for static files
   */
  async scanAssets(assetsPath) {
    const assets = []
    const assetCategories = ['fonts', 'icons', 'images', 'styles']
    
    for (const category of assetCategories) {
      const categoryPath = path.join(assetsPath, category)
      if (await this.fileExists(categoryPath)) {
        const categoryFiles = await this.scanDirectory(categoryPath)
        assets.push({
          category,
          files: categoryFiles,
          count: categoryFiles.length
        })
      }
    }

    return assets
  }

  /**
   * Scan directory recursively
   */
  async scanDirectory(dirPath) {
    const files = []
    const entries = await fs.readdir(dirPath, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name)
      
      if (entry.isFile()) {
        const stats = await fs.stat(fullPath)
        files.push({
          name: entry.name,
          path: fullPath,
          size: stats.size,
          extension: path.extname(entry.name)
        })
      } else if (entry.isDirectory()) {
        const subFiles = await this.scanDirectory(fullPath)
        files.push(...subFiles)
      }
    }

    return files
  }

  /**
   * Build dependency cache for faster access
   */
  async buildDependencyCache() {
    const cache = {
      packages: new Map(),
      binaries: new Map(),
      assets: new Map(),
      searchIndex: new Map()
    }

    for (const [usbPath, manifest] of this.manifests) {
      // Cache packages
      for (const pkg of manifest.node_modules) {
        cache.packages.set(pkg.name, pkg)
        cache.searchIndex.set(pkg.name, { type: 'package', usbPath, data: pkg })
      }

      // Cache binaries
      for (const binary of manifest.binaries) {
        cache.binaries.set(binary.name, binary)
        cache.searchIndex.set(binary.name, { type: 'binary', usbPath, data: binary })
      }

      // Cache assets
      for (const assetCategory of manifest.assets) {
        for (const asset of assetCategory.files) {
          const key = `${assetCategory.category}/${asset.name}`
          cache.assets.set(key, asset)
          cache.searchIndex.set(key, { type: 'asset', usbPath, data: asset })
        }
      }
    }

    this.dependencyCache = cache
  }

  /**
   * Validate all dependencies
   */
  async validateDependencies() {
    const validationResults = {
      valid: 0,
      invalid: 0,
      warnings: [],
      errors: []
    }

    // Validate packages
    for (const [name, pkg] of this.dependencyCache.packages) {
      const isValid = await this.validatePackage(pkg)
      if (isValid) {
        validationResults.valid++
      } else {
        validationResults.invalid++
        validationResults.errors.push(`Invalid package: ${name}@${pkg.version}`)
      }
    }

    // Validate binaries
    for (const [name, binary] of this.dependencyCache.binaries) {
      const isValid = await this.validateBinary(binary)
      if (isValid) {
        validationResults.valid++
      } else {
        validationResults.invalid++
        validationResults.errors.push(`Invalid binary: ${name}`)
      }
    }

    // Validate assets
    for (const [key, asset] of this.dependencyCache.assets) {
      const isValid = await this.validateAsset(asset)
      if (isValid) {
        validationResults.valid++
      } else {
        validationResults.invalid++
        validationResults.warnings.push(`Missing asset: ${key}`)
      }
    }

    if (validationResults.invalid > 0) {
      console.warn(`Dependency validation complete: ${validationResults.valid} valid, ${validationResults.invalid} invalid`)
    } else {
      console.log(`All ${validationResults.valid} dependencies validated successfully`)
    }

    return validationResults
  }

  /**
   * Get dependency by name or path
   */
  getDependency(name, type = null) {
    if (type) {
      switch (type) {
        case 'package':
          return this.dependencyCache.packages.get(name)
        case 'binary':
          return this.dependencyCache.binaries.get(name)
        case 'asset':
          const key = name.split('/').length > 1 ? name : `default/${name}`
          return this.dependencyCache.assets.get(key)
      }
    }
    
    return this.dependencyCache.searchIndex.get(name)
  }

  /**
   * Load dependency into memory or process
   */
  async loadDependency(name, type = null) {
    const dependency = this.getDependency(name, type)
    if (!dependency) {
      throw new Error(`Dependency not found: ${name}`)
    }

    switch (dependency.type) {
      case 'package':
        return await this.loadPackage(dependency.data)
      case 'binary':
        return await this.loadBinary(dependency.data)
      case 'asset':
        return await this.loadAsset(dependency.data)
      default:
        throw new Error(`Unknown dependency type: ${dependency.type}`)
    }
  }

  /**
   * Load npm package
   */
  async loadPackage(pkg) {
    try {
      // In local mode, we need to load package from USB path
      const packagePath = pkg.path
      const packageJson = path.join(packagePath, 'package.json')
      
      if (!await this.fileExists(packageJson)) {
        throw new Error(`Package.json not found: ${packageJson}`)
      }

      // Load package information
      const pkgInfo = JSON.parse(await fs.readFile(packageJson, 'utf8'))
      
      return {
        name: pkgInfo.name,
        version: pkgInfo.version,
        main: pkgInfo.main || 'index.js',
        dependencies: pkgInfo.dependencies || {},
        path: packagePath,
        isValid: true
      }
    } catch (error) {
      throw new Error(`Failed to load package ${pkg.name}: ${error.message}`)
    }
  }

  /**
   * Load binary executable
   */
  async loadBinary(binary) {
    try {
      // Check if binary is executable and accessible
      await fs.access(binary.path, fs.constants.X_OK)
      
      return {
        name: binary.name,
        path: binary.path,
        size: binary.size,
        executable: true,
        isValid: true
      }
    } catch (error) {
      throw new Error(`Failed to load binary ${binary.name}: ${error.message}`)
    }
  }

  /**
   * Load asset file
   */
  async loadAsset(asset) {
    try {
      const content = await fs.readFile(asset.path, 'utf8')
      
      return {
        name: asset.name,
        path: asset.path,
        size: asset.size,
        content: content,
        isValid: true
      }
    } catch (error) {
      throw new Error(`Failed to load asset ${asset.name}: ${error.message}`)
    }
  }

  /**
   * Calculate total size of directory
   */
  async getDirectorySize(dirPath) {
    let totalSize = 0
    const entries = await fs.readdir(dirPath, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name)
      
      if (entry.isDirectory()) {
        totalSize += await this.getDirectorySize(fullPath)
      } else {
        const stats = await fs.stat(fullPath)
        totalSize += stats.size
      }
    }

    return totalSize
  }

  /**
   * Calculate total size of dependencies on USB
   */
  async calculateTotalSize(usbPath, subDir) {
    try {
      const dirPath = path.join(usbPath, subDir)
      if (!await this.fileExists(dirPath)) {
        return 0
      }
      return await this.getDirectorySize(dirPath)
    } catch (error) {
      return 0
    }
  }

  /**
   * Check if file exists
   */
  async fileExists(filePath) {
    try {
      await fs.access(filePath)
      return true
    } catch {
      return false
    }
  }

  /**
   * Check if file is executable
   */
  isExecutable(filename) {
    const executableExtensions = ['.exe', '.bin', '.command', '.sh', '.app']
    return executableExtensions.includes(path.extname(filename)) ||
           filename.includes('node') ||
           filename.includes('npm') ||
           !path.extname(filename)
  }

  /**
   * Validate package integrity
   */
  async validatePackage(pkg) {
    try {
      const packageJsonPath = path.join(pkg.path, 'package.json')
      if (!await this.fileExists(packageJsonPath)) {
        return false
      }

      const packageJson = JSON.parse(await fs.readFile(packageJsonPath, 'utf8'))
      return packageJson.name === pkg.name && packageJson.version === pkg.version
    } catch {
      return false
    }
  }

  /**
   * Validate binary integrity
   */
  async validateBinary(binary) {
    try {
      await fs.access(binary.path, fs.constants.R_OK)
      return true
    } catch {
      return false
    }
  }

  /**
   * Validate asset integrity
   */
  async validateAsset(asset) {
    try {
      await fs.access(asset.path, fs.constants.R_OK)
      return true
    } catch {
      return false
    }
  }

  /**
   * Get dependency statistics
   */
  getDependencyStats() {
    return {
      totalDependencies: this.dependencyCache.packets.size + 
                        this.dependencyCache.binaries.size + 
                        this.dependencyCache.assets.size,
      packages: {
        count: this.dependencyCache.packages.size,
        list: Array.from(this.dependencyCache.packages.keys())
      },
      binaries: {
        count: this.dependencyCache.binaries.size,
        list: Array.from(this.dependencyCache.binaries.keys())
      },
      assets: {
        count: this.dependencyCache.assets.size,
        list: Array.from(this.dependencyCache.assets.keys())
      },
      usbDrives: {
        count: this.manifests.size,
        paths: Array.from(this.manifests.keys())
      }
    }
  }

  /**
   * Check if zero-network mode is ready
   */
  isReady() {
    return this.isInitialized && this.manifests.size > 0
  }

  /**
   * Get available USB drives with dependencies
   */
  getAvailableDrives() {
    return Array.from(this.manifests.keys())
  }

  /**
   * Clean up resources
   */
  async cleanup() {
    this.dependencyCache.clear()
    this.manifests.clear()
    this.isInitialized = false
    console.log('Zero-network mode cleaned up')
  }
}

module.exports = ZeroNetworkManager