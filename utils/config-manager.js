const fs = require('fs').promises
const path = require('path')

/**
 * Configuration Manager for different deployment modes
 */
class ConfigManager {
  constructor() {
    this.configPath = path.join(process.cwd(), 'config')
    this.configFile = path.join(this.configPath, 'config.json')
    this.modeConfigs = {}
    this.currentMode = null
    this.listeners = new Map()
    
    // Initialize mode-specific configurations
    this.initializeModeConfigs()
  }

  /**
   * Initialize mode-specific configurations
   */
  initializeModeConfigs() {
    this.modeConfigs = {
      local: {
        name: "Local Mode",
        description: "Full local execution with zero network requirements",
        specifications: {
          minRAM: 10,
          networkRequired: false,
          features: [
            "Pre-installed dependencies on USB",
            "Zero network connectivity required",
            "Local-only execution",
            "Full performance optimization",
            "Instant startup",
            "Offline capable"
          ]
        },
        config: {
          deploymentMode: "local",
          preferences: {
            forceMode: "local",
            offlineRequired: true,
            maxPerformance: true,
            minimalStorage: false
          },
          network: {
            localMode: "zero-network",
            cloudFallback: false,
            requiredUrls: [],
            fallbackUrls: []
          },
          paths: {
            config: "./config/local",
            data: "./data/local",
            cache: "./cache/local",
            logs: "./logs/local",
            temp: "./temp/local"
          },
          features: {
            autoDetectMode: true,
            usbMonitoring: true,
            backgroundSync: false,
            performanceMonitoring: true
          }
        }
      },
      hybrid: {
        name: "Hybrid Mode",
        description: "Cloud-first with local fallback capabilities",
        specifications: {
          minRAM: 8,
          maxRAM: 10,
          networkRequired: true,
          features: [
            "Primary cloud execution",
            "Local fallback available",
            "USB dependency sync",
            "Network-aware switching",
            "Balanced performance",
            "Graceful degradation"
          ]
        },
        config: {
          deploymentMode: "hybrid",
          preferences: {
            forceMode: "hybrid",
            offlineRequired: false,
            maxPerformance: true,
            minimalStorage: false
          },
          network: {
            localMode: "hybrid",
            cloudFallback: true,
            requiredUrls: [],
            fallbackUrls: []
          },
          paths: {
            config: "./config/hybrid",
            data: "./data/hybrid",
            cache: "./cache/hybrid",
            logs: "./logs/hybrid",
            temp: "./temp/hybrid"
          },
          features: {
            autoDetectMode: true,
            usbMonitoring: true,
            backgroundSync: true,
            performanceMonitoring: true
          }
        }
      },
      cloud: {
        name: "Cloud Mode",
        description: "Cloud execution with optimized streaming",
        specifications: {
          maxRAM: 8,
          networkRequired: true,
          features: [
            "Cloud-based execution",
            "Network connectivity required",
            "Streaming UI components",
            "Minimal local storage",
            "Auto-scaling resources",
            "Zero local dependencies"
          ]
        },
        config: {
          deploymentMode: "cloud",
          preferences: {
            forceMode: "cloud",
            offlineRequired: false,
            maxPerformance: false,
            minimalStorage: true
          },
          network: {
            localMode: "cloud-first",
            cloudFallback: false,
            requiredUrls: [],
            fallbackUrls: []
          },
          paths: {
            config: "./config/cloud",
            data: "./data/cloud",
            cache: "./cache/cloud",
            logs: "./logs/cloud",
            temp: "./temp/cloud"
          },
          features: {
            autoDetectMode: false,
            usbMonitoring: false,
            backgroundSync: false,
            performanceMonitoring: false
          }
        }
      }
    }
  }

  /**
   * Load configuration from file
   */
  async loadConfig() {
    try {
      await fs.access(this.configPath)
    } catch {
      await fs.mkdir(this.configPath, { recursive: true })
      await this.saveDefaultConfig()
    }

    try {
      const configData = await fs.readFile(this.configFile, 'utf8')
      return JSON.parse(configData)
    } catch (error) {
      console.error('Error loading config:', error)
      return await this.saveDefaultConfig()
    }
  }

  /**
   * Save configuration to file
   */
  async saveConfig(config) {
    try {
      await fs.writeFile(this.configFile, JSON.stringify(config, null, 2))
      return true
    } catch (error) {
      console.error('Error saving config:', error)
      return false
    }
  }

  /**
   * Save default configuration
   */
  async saveDefaultConfig() {
    const defaultConfig = {
      name: "lobster-launcher",
      version: "1.0.0",
      deploymentMode: "detecting",
      preferences: {
        forceMode: null,
        offlineRequired: false,
        maxPerformance: true,
        minimalStorage: false
      },
      migration: {
        autoSync: true,
        lastSync: null,
        syncInterval: 300000,
        backupBeforeSync: true
      },
      network: {
        localMode: "zero-network",
        cloudFallback: true,
        requiredUrls: [],
        fallbackUrls: []
      },
      ui: {
        theme: "light",
        language: "en",
        autoUpdate: true
      },
      paths: {
        config: "./config",
        data: "./data",
        cache: "./cache",
        logs: "./logs",
        temp: "./temp"
      },
      features: {
        autoDetectMode: true,
        usbMonitoring: true,
        backgroundSync: true,
        performanceMonitoring: true
      },
      debug: {
        enabled: false,
        logLevel: "info",
        maxLogFiles: 10
      }
    }

    return await this.saveConfig(defaultConfig)
  }

  /**
   * Get current configuration
   */
  async getCurrentConfig() {
    const config = await this.loadConfig()
    this.currentMode = config.deploymentMode
    return config
  }

  /**
   * Get mode-specific configuration
   */
  getModeConfig(mode) {
    return this.modeConfigs[mode] || null
  }

  /**
   * Get all available modes
   */
  getAvailableModes() {
    return Object.keys(this.modeConfigs)
  }

  /**
   * Get system recommendation based on specs
   */
  getSystemRecommendation(ramGB) {
    if (ramGB >= 10) {
      return 'local'
    } else if (ramGB >= 8) {
      return 'hybrid'
    } else {
      return 'cloud'
    }
  }

  /**
   * Validate configuration for specific mode
   */
  validateConfigForMode(config, mode) {
    const modeConfig = this.getModeConfig(mode)
    if (!modeConfig) {
      throw new Error(`Unknown mode: ${mode}`)
    }

    const validationErrors = []

    // Check RAM requirements
    if (modeConfig.specifications.minRAM) {
      // This would require system info - for now, assume valid
      // validationErrors.push(`Insufficient RAM for ${mode} mode`)
    }

    // Check network requirements
    if (modeConfig.specifications.networkRequired && !config.network.cloudFallback) {
      validationErrors.push(`Network connectivity required for ${mode} mode`)
    }

    return {
      isValid: validationErrors.length === 0,
      errors: validationErrors,
      modeConfig
    }
  }

  /**
   * Switch deployment mode
   */
  async switchMode(mode, options = {}) {
    const modeConfig = this.getModeConfig(mode)
    if (!modeConfig) {
      throw new Error(`Invalid mode: ${mode}`)
    }

    // Validate current system can support this mode
    // In real implementation, check actual system specs
    const currentConfig = await this.getCurrentConfig()
    
    // Validate configuration
    const validation = this.validateConfigForMode(currentConfig, mode)
    if (!validation.isValid) {
      throw new Error(`Cannot switch to ${mode} mode: ${validation.errors.join(', ')}`)
    }

    // Update configuration
    const updatedConfig = {
      ...currentConfig,
      deploymentMode: mode,
      preferences: {
        ...currentConfig.preferences,
        forceMode: options.forceMode || mode
      },
      ...modeConfig.config
    }

    // Save updated configuration
    const success = await this.saveConfig(updatedConfig)
    if (!success) {
      throw new Error('Failed to save configuration')
    }

    // Create mode-specific directories if needed
    await this.createModeDirectories(mode, updatedConfig.paths)

    // Emit change event
    this.emit('modeChanged', {
      oldMode: currentConfig.deploymentMode,
      newMode: mode,
      config: updatedConfig,
      options
    })

    return {
      success: true,
      mode,
      config: updatedConfig,
      message: `Successfully switched to ${mode} mode`
    }
  }

  /**
   * Create mode-specific directories
   */
  async createModeDirectories(mode, paths) {
    const directories = Object.values(paths)
    
    for (const dir of directories) {
      try {
        await fs.mkdir(dir, { recursive: true })
      } catch (error) {
        console.warn(`Failed to create directory ${dir}:`, error.message)
      }
    }
  }

  /**
   * Get performance optimization settings for current mode
   */
  getPerformanceSettings() {
    const mode = this.currentMode || 'detecting'
    const modeConfig = this.getModeConfig(mode)
    
    if (!modeConfig) {
      return {
        optimizations: [],
        recommendations: []
      }
    }

    const settings = {
      mode,
      optimizations: [],
      recommendations: [],
      restrictions: []
    }

    // Add mode-specific optimizations
    if (mode === 'local') {
      settings.optimizations.push('cache-all-dependencies', 'preload-assets')
      settings.restrictions.push('no-network-calls')
    } else if (mode === 'hybrid') {
      settings.optimizations.push('smart-caching', 'lazy-loading')
      settings.restrictions.push('offline-capable')
    } else if (mode === 'cloud') {
      settings.optimizations.push('streaming-assets', 'minimal-local-storage')
      settings.restrictions.push('network-required')
    }

    return settings
  }

  /**
   * Get network configuration for current mode
   */
  getNetworkConfig() {
    const mode = this.currentMode || 'detecting'
    const modeConfig = this.getModeConfig(mode)
    
    if (!modeConfig) {
      return {
        mode: 'detecting',
        requiredUrls: [],
        allowedDomains: [],
        restrictions: []
      }
    }

    const config = {
      mode,
      requiredUrls: modeConfig.specifications.networkRequired ? 
        ['https://api.lobster-launcher.com', 'https://cdn.lobster-launcher.com'] : 
        [],
      allowedDomains: [],
      restrictions: [],
      fallbackUrls: modeConfig.config.network.fallbackUrls
    }

    // Add domain restrictions based on mode
    if (mode === 'local') {
      config.restrictions.push('no-external-domains')
      config.allowedDomains.push('localhost')
    } else if (mode === 'hybrid') {
      config.restrictions.push('fallback-only-required')
    } else if (mode === 'cloud') {
      config.allowedDomains.push('*.lobster-launcher.com')
    }

    return config
  }

  /**
   * Auto-detect best mode for current system
   */
  async autoDetectMode(systemInfo) {
    if (!systemInfo || !systemInfo.ramGB) {
      throw new Error('System information required for auto-detection')
    }

    const recommendedMode = this.getSystemRecommendation(systemInfo.ramGB)
    
    // Check if current mode matches recommendation
    const currentConfig = await this.getCurrentConfig()
    if (currentConfig.deploymentMode === recommendedMode) {
      return {
        recommendedMode,
        currentMode: currentConfig.deploymentMode,
        needsChange: false,
        reason: 'Already in optimal mode'
      }
    }

    return {
      recommendedMode,
      currentMode: currentConfig.deploymentMode,
      needsChange: true,
      reason: `System has ${systemInfo.ramGB}GB RAM, recommended ${recommendedMode} mode`
    }
  }

  /**
   * Get configuration schema for validation
   */
  getConfigurationSchema() {
    return {
      type: "object",
      properties: {
        name: { type: "string" },
        version: { type: "string" },
        deploymentMode: { 
          type: "string", 
          enum: ["local", "hybrid", "cloud", "detecting"]
        },
        preferences: {
          type: "object",
          properties: {
            forceMode: { type: "string", enum: ["local", "hybrid", "cloud"] },
            offlineRequired: { type: "boolean" },
            maxPerformance: { type: "boolean" },
            minimalStorage: { type: "boolean" }
          }
        },
        network: {
          type: "object",
          properties: {
            localMode: { type: "string" },
            cloudFallback: { type: "boolean" }
          }
        }
      },
      required: ["name", "version", "deploymentMode"]
    }
  }

  // Event handling
  on(event, handler) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event).add(handler)
  }

  off(event, handler) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(handler)
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error(`Error in config event handler for ${event}:`, error)
        }
      })
    }
  }
}

module.exports = ConfigManager