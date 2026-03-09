#!/usr/bin/env node

const ConfigManager = require('./utils/config-manager')
const { detectSystem } = require('./utils/system-detection')
const usbManager = require('./utils/usb-manager')
const MigrationManager = require('./utils/migration-manager')
const express = require('express')
const path = require('path')

/**
 * Main application entry point
 * Orchestrates all components and starts the web interface
 */
class LobsterLauncher {
  constructor() {
    this.configManager = new ConfigManager()
    // USB manager is already a singleton instance, not a class
    this.migrationManager = new MigrationManager()
    this.app = express()
    this.server = null
    this.currentConfig = null
    this.isRunning = false
    
    // Initialize components
    this.initialize()
  }

  async initialize() {
    try {
      console.log('Initializing Lobster Launcher...')
      
      // Load configuration
      this.currentConfig = await this.configManager.getCurrentConfig()
      console.log('Configuration loaded:', this.currentConfig.deploymentMode)
      
      // Set up event handlers
      this.setupEventHandlers()
      
      // Start USB monitoring
      usbManager.startMonitoring()
      
      // Detect system configuration
      const systemInfo = await detectSystem()
      console.log('System detected:', systemInfo)
      // Set up web server
      this.setupWebServer()
      
      // Start the application
      await this.start()
      
    } catch (error) {
      console.error('Failed to initialize Lobster Launcher:', error)
      process.exit(1)
    }
  }

  setupEventHandlers() {
    // Configuration change handler
    this.configManager.on('modeChanged', (data) => {
      console.log(`Mode changed to ${data.newMode}`)
      this.currentConfig = data.config
    })

    // USB device handler
    usbManager.on('deviceAdded', (device) => {
      console.log('USB device added:', device.manufacturer, device.product)
      if (device.isLauncherDevice) {
        console.log('Launcher device detected!')
      }
    })

    usbManager.on('deviceRemoved', (device) => {
      console.log('USB device removed:', device.manufacturer, device.product)
    })
  }

  setupWebServer() {
    this.app.use(express.json())
    this.app.use(express.static(path.join(__dirname, 'dist')))
    
    // API routes
    this.app.get('/api/config', (req, res) => {
      res.json(this.currentConfig)
    })

    this.app.get('/api/system', (req, res) => {
      detectSystem().then(result => {
        res.json(result.data)
      }).catch(error => {
        res.status(500).json({ error: error.message })
      })
    })

    this.app.get('/api/usb-status', (req, res) => {
      const devices = usbManager.getConnectedDevices()
      const hasLauncher = usbManager.hasLauncherDevice()
      res.json({
        connected: devices.length > 0,
        devices,
        hasLauncher,
        bestDevice: usbManager.getBestLauncherDevice()
      })
    })

    this.app.post('/api/migration/export', async (req, res) => {
      try {
        const { usbPath, options } = req.body
        const result = await this.migrationManager.exportToUSB(usbPath, options)
        res.json(result)
      } catch (error) {
        res.status(500).json({ error: error.message })
      }
    })

    this.app.post('/api/migration/import', async (req, res) => {
      try {
        const { usbPath, migrationId, options } = req.body
        const result = await this.migrationManager.importFromUSB(usbPath, migrationId, options)
        res.json(result)
      } catch (error) {
        res.status(500).json({ error: error.message })
      }
    })

    this.app.post('/api/migration/sync', async (req, res) => {
      try {
        const { usbPath, options } = req.body
        const result = await this.migrationManager.sync(usbPath, options)
        res.json(result)
      } catch (error) {
        res.status(500).json({ error: error.message })
      }
    })

    this.app.post('/api/mode/switch', async (req, res) => {
      try {
        const { mode, options } = req.body
        const result = await this.configManager.switchMode(mode, options)
        res.json(result)
      } catch (error) {
        res.status(500).json({ error: error.message })
      }
    })

    this.app.get('/api/performance-settings', (req, res) => {
      const settings = this.configManager.getPerformanceSettings()
      res.json(settings)
    })

    this.app.get('/api/network-config', (req, res) => {
      const config = this.configManager.getNetworkConfig()
      res.json(config)
    })

    this.app.get('/api/migration-history', (req, res) => {
      const history = this.migrationManager.getMigrationHistory()
      res.json(history)
    })

    this.app.get('/api/mode-config/:mode', (req, res) => {
      const modeConfig = this.configManager.getModeConfig(req.params.mode)
      if (modeConfig) {
        res.json(modeConfig)
      } else {
        res.status(404).json({ error: 'Mode not found' })
      }
    })

    this.app.get('/api/auto-detect', async (req, res) => {
      try {
        const systemInfo = await detectSystem()
        const recommendation = await this.configManager.autoDetectMode(systemInfo.data)
        res.json({
          systemInfo: systemInfo.data,
          recommendation,
          availableModes: this.configManager.getAvailableModes()
        })
      } catch (error) {
        res.status(500).json({ error: error.message })
      }
    })

    // Fallback for all other routes
    this.app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'))
    })
  }

  async start() {
    try {
      // Auto-detect deployment mode
      const systemInfo = await detectSystem()
      const autoDetectResult = await this.configManager.autoDetectMode(systemInfo.data)
      
      if (autoDetectResult.needsChange) {
        console.log(`Auto-detecting optimal mode: ${autoDetectResult.recommendedMode}`)
        await this.configManager.switchMode(autoDetectResult.recommendedMode)
      }

      // Start web server
      const port = process.env.PORT || 3000
      this.server = this.app.listen(port, '0.0.0.0', () => {
        console.log(`Lobster Launcher running on http://localhost:${port}`)
        console.log(`Current mode: ${this.currentConfig.deploymentMode}`)
        
        // Try to open browser automatically
        this.openBrowser(`http://localhost:${port}`)
      })

      this.isRunning = true
      
    } catch (error) {
      console.error('Failed to start Lobster Launcher:', error)
      throw error
    }
  }

  stop() {
    if (this.server) {
      this.server.close(() => {
        console.log('Lobster Launcher stopped')
      })
    }
    this.isRunning = false
  }

  openBrowser(url) {
    const { exec } = require('child_process')
    
    // Try different browsers based on platform
    const browsers = []
    
    if (process.platform === 'darwin') {
      browsers.push('open')
    } else if (process.platform === 'win32') {
      browsers.push('start')
    } else {
      browsers.push('xdg-open', 'google-chrome', 'firefox')
    }
    
    // Try each browser in sequence
    const tryBrowser = (index) => {
      if (index >= browsers.length) {
        console.log('Could not open any browser')
        return
      }
      
      const browser = browsers[index]
      exec(`"${browser}" "${url}"`, (error, stdout, stderr) => {
        if (error) {
          // Try next browser
          tryBrowser(index + 1)
        } else {
          console.log(`Opened browser: ${browser}`)
        }
      })
    }
    
    // Start trying browsers
    tryBrowser(0)
  }

  // Public API methods for external integration
  async getCurrentMode() {
    return this.currentConfig.deploymentMode
  }

  async getSystemInfo() {
    return await detectSystem()
  }

  async getUSBStatus() {
    const devices = usbManager.getConnectedDevices()
    return {
      connected: devices.length > 0,
      devices,
      hasLauncher: usbManager.hasLauncherDevice(),
      bestDevice: usbManager.getBestLauncherDevice()
    }
  }
}

// Start the application if this is the main module
if (require.main === module) {
  const launcher = new LobsterLauncher()
  
  // Handle graceful shutdown
  process.on('SIGINT', () => {
    console.log('\nShutting down Lobster Launcher...')
    launcher.stop()
    process.exit(0)
  })
  
  process.on('SIGTERM', () => {
    console.log('\nShutting down Lobster Launcher...')
    launcher.stop()
    process.exit(0)
  })
}

module.exports = LobsterLauncher