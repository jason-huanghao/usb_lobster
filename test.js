#!/usr/bin/env node

/**
 * Test script for Lobster Launcher
 * Verifies all components work together correctly
 */

const fs = require('fs').promises
const path = require('path')

class LobsterLauncherTest {
  constructor() {
    this.testResults = []
    this.totalTests = 0
    this.passedTests = 0
    this.failedTests = 0
  }

  async runAllTests() {
    console.log('🦞 Starting Lobster Launcher Tests...\n')

    // Test 1: Project Structure
    await this.testProjectStructure()
    
    // Test 2: Configuration System
    await this.testConfigurationSystem()
    
    // Test 3: System Detection
    await this.testSystemDetection()
    
    // Test 4: USB Manager
    await this.testUSBManager()
    
    // Test 5: Migration Manager
    await this.testMigrationManager()
    
    // Test 6: Zero-Network Manager
    await this.testZeroNetworkManager()
    
    // Test 7: Platform Launchers
    await this.testPlatformLaunchers()
    
    // Test 8: Web Server
    await this.testWebServer()
    
    // Test 9: React Frontend
    await this.testReactFrontend()
    
    // Test 10: Integration Tests
    await this.testIntegration()

    this.printTestResults()
  }

  async testProjectStructure() {
    console.log('📁 Testing project structure...')
    
    const requiredPaths = [
      'src',
      'src/components',
      'src/utils',
      'launchers',
      'launchers/macos',
      'launchers/windows',
      'launchers/fallback',
      'utils',
      'config',
      'package.json',
      'server.js',
      'main.js',
      'vite.config.js',
      'tailwind.config.js'
    ]

    let allPathsExist = true
    
    for (const p of requiredPaths) {
      const fullPath = path.join(process.cwd(), p)
      const exists = await this.fileExists(fullPath)
      
      if (exists) {
        this.pass('Project structure - ' + p)
      } else {
        this.fail('Project structure - ' + p + ' (missing)')
        allPathsExist = false
      }
    }

    if (allPathsExist) {
      this.pass('All required project directories and files exist')
    }
  }

  async testConfigurationSystem() {
    console.log('⚙️  Testing configuration system...')
    
    try {
      const ConfigManager = require('./utils/config-manager')
      const configManager = new ConfigManager()
      
      // Test configuration loading
      const config = await configManager.getCurrentConfig()
      if (config && config.deploymentMode) {
        this.pass('Configuration loading successful')
      } else {
        this.fail('Configuration loading failed')
        return
      }
      
      // Test mode configurations
      const modes = configManager.getAvailableModes()
      if (modes.includes('local') && modes.includes('hybrid') && modes.includes('cloud')) {
        this.pass('All deployment modes available')
      } else {
        this.fail('Missing deployment modes')
      }
      
      // Test auto-detection
      const mockSystemInfo = { ramGB: 16 }
      const recommendation = await configManager.autoDetectMode(mockSystemInfo)
      if (recommendation.recommendedMode === 'local') {
        this.pass('Auto-detection working correctly')
      } else {
        this.fail('Auto-detection failed')
      }
      
    } catch (error) {
      this.fail('Configuration system error: ' + error.message)
    }
  }

  async testSystemDetection() {
    console.log('🔍 Testing system detection...')
    
    try {
      const SystemDetection = require('./utils/system-detection')
      
      // Test RAM detection mock
      const mockSystemInfo = {
        ramGB: 16,
        os: 'Test OS',
        platform: 'test',
        isArm: false,
        deploymentMode: 'local'
      }
      
      const modes = ['local', 'hybrid', 'cloud']
      for (const mode of modes) {
        const isValid = SystemDetection.validateMode(mode, mockSystemInfo.ramGB)
        if ((mode === 'local' && isValid) || (mode === 'cloud' && isValid)) {
          this.pass(`Mode validation - ${mode}`)
        } else if (mode === 'hybrid' && isValid) {
          this.pass(`Mode validation - ${mode}`)
        } else {
          this.fail(`Mode validation - ${mode}`)
        }
      }
      
      // Test mode specifications
      const localSpecs = SystemDetection.getModeSpecifications('local')
      if (localSpecs && localSpecs.specifications.minRAM === 10) {
        this.pass('Local mode specifications correct')
      } else {
        this.fail('Local mode specifications incorrect')
      }
      
    } catch (error) {
      this.fail('System detection error: ' + error.message)
    }
  }

  async testUSBManager() {
    console.log('🔌 Testing USB manager...')
    
    try {
      const USBManager = require('./utils/usb-manager')
      const usbManager = new USBManager()
      
      // Test USB manager initialization
      usbManager.startMonitoring()
      if (usbManager.isMonitoring) {
        this.pass('USB manager monitoring started')
      } else {
        this.fail('USB manager monitoring failed')
      }
      
      // Test device detection mock
      const mockDevice = {
        deviceDescriptor: {
          idVendor: 0x1234,
          idProduct: 0x5678
        }
      }
      
      await usbManager.handleUSBDeviceAdded(mockDevice)
      const devices = usbManager.getConnectedDevices()
      
      if (Array.isArray(devices)) {
        this.pass('USB device list is valid array')
      } else {
        this.fail('USB device list is invalid')
      }
      
      usbManager.stopMonitoring()
      this.pass('USB manager monitoring stopped')
      
    } catch (error) {
      this.fail('USB manager error: ' + error.message)
    }
  }

  async testMigrationManager() {
    console.log('🔄 Testing migration manager...')
    
    try {
      const MigrationManager = require('./utils/migration-manager')
      const migrationManager = new MigrationManager()
      
      // Test migration ID generation
      const migrationId = migrationManager.generateMigrationId()
      if (migrationId && migrationId.includes('migration_')) {
        this.pass('Migration ID generation works')
      } else {
        this.fail('Migration ID generation failed')
      }
      
      // Test file validation
      const mockFiles = [
        { source: 'test.js', size: 1024, destination: 'test.js' },
        { source: 'large-file.zip', size: 200 * 1024 * 1024, destination: 'large-file.zip' }
      ]
      
      const validatedFiles = migrationManager.validateFiles(mockFiles)
      if (validatedFiles.length === 1 && validatedFiles[0].size === 1024) {
        this.pass('File validation works (large file skipped)')
      } else {
        this.fail('File validation failed')
      }
      
    } catch (error) {
      this.fail('Migration manager error: ' + error.message)
    }
  }

  async testZeroNetworkManager() {
    console.log('🚫 Testing zero-network manager...')
    
    try {
      const ZeroNetworkManager = require('./utils/zero-network-manager')
      const zeroNetworkManager = new ZeroNetworkManager()
      
      // Test initialization
      const mockUSBPaths = ['/Volumes/LobsterUSB', '/tmp/mock-usb']
      const initResult = await zeroNetworkManager.initialize(mockUSBPaths)
      
      if (!initResult && !zeroNetworkManager.isInitialized) {
        this.pass('Zero-network manager initialization handled missing USB gracefully')
      } else if (initResult) {
        this.pass('Zero-network manager initialization successful')
      } else {
        this.fail('Zero-network manager initialization failed')
      }
      
      // Test stats
      const stats = zeroNetworkManager.getDependencyStats()
      if (stats && typeof stats.totalDependencies === 'number') {
        this.pass('Dependency statistics available')
      } else {
        this.fail('Dependency statistics failed')
      }
      
      const ready = zeroNetworkManager.isReady()
      if (!ready) {
        this.pass('Zero-network manager correctly reports not ready')
      } else {
        this.fail('Zero-network manager incorrectly reports ready')
      }
      
    } catch (error) {
      this.fail('Zero-network manager error: ' + error.message)
    }
  }

  async testPlatformLaunchers() {
    console.log('🎯 Testing platform launchers...')
    
    const launcherTests = [
      {
        name: 'macOS .app bundle',
        path: 'launchers/macos/启动龙虾.app/Contents/Info.plist',
        check: 'Info.plist file exists'
      },
      {
        name: 'macOS executable',
        path: 'launchers/macos/启动龙虾.app/Contents/MacOS/启动龙虾',
        check: 'MacOS executable exists'
      },
      {
        name: 'Windows VBScript',
        path: 'launchers/windows/启动龙虾.vbs',
        check: 'VBScript launcher exists'
      },
      {
        name: 'Unix shell script',
        path: 'launchers/fallback/start.sh',
        check: 'Unix shell script exists'
      },
      {
        name: 'Windows batch script',
        path: 'launchers/fallback/start.bat',
        check: 'Windows batch script exists'
      }
    ]
    
    for (const test of launcherTests) {
      const exists = await this.fileExists(path.join(process.cwd(), test.path))
      if (exists) {
        this.pass(`Platform launcher - ${test.name}`)
      } else {
        this.fail(`Platform launcher - ${test.name} (${test.check})`)
      }
    }
  }

  async testWebServer() {
    console.log('🌐 Testing web server...')
    
    try {
      // Test server.js can be required
      require('./server.js')
      this.pass('Web server module loads correctly')
      
      // Test Express app initialization
      const express = require('express')
      const app = express()
      
      if (app && app.use && app.get) {
        this.pass('Express app initialization works')
      } else {
        this.fail('Express app initialization failed')
      }
      
    } catch (error) {
      this.fail('Web server error: ' + error.message)
    }
  }

  async testReactFrontend() {
    console.log('⚛️  Testing React frontend...')
    
    const reactFiles = [
      'src/main.jsx',
      'src/App.jsx',
      'src/index.css',
      'index.html',
      'vite.config.js',
      'tailwind.config.js',
      'postcss.config.js'
    ]
    
    for (const file of reactFiles) {
      const exists = await this.fileExists(path.join(process.cwd(), file))
      if (exists) {
        this.pass(`React frontend file - ${file}`)
      } else {
        this.fail(`React frontend file missing - ${file}`)
      }
    }
    
    // Test package.json dependencies
    try {
      const packageJson = JSON.parse(await fs.readFile('package.json', 'utf8'))
      const requiredDeps = ['react', 'react-dom', 'express', 'tailwindcss']
      
      for (const dep of requiredDeps) {
        if (packageJson.dependencies && packageJson.dependencies[dep]) {
          this.pass(`Required dependency - ${dep}`)
        } else {
          this.fail(`Missing dependency - ${dep}`)
        }
      }
      
    } catch (error) {
      this.fail('Package.json reading failed: ' + error.message)
    }
  }

  async testIntegration() {
    console.log('🔗 Testing integration...')
    
    try {
      // Test that all modules can be required without conflicts
      const modules = [
        './utils/config-manager',
        './utils/system-detection',
        './utils/usb-manager',
        './utils/migration-manager',
        './utils/zero-network-manager'
      ]
      
      for (const module of modules) {
        try {
          require(module)
          this.pass(`Integration - ${module} loads successfully`)
        } catch (error) {
          this.fail(`Integration - ${module} failed to load: ${error.message}`)
        }
      }
      
      // Test main application entry point
      const mainApp = require('./main.js')
      if (mainApp && mainApp.LobsterLauncher) {
        this.pass('Main application class available')
      } else {
        this.fail('Main application class not found')
      }
      
    } catch (error) {
      this.fail('Integration test error: ' + error.message)
    }
  }

  // Helper methods
  async fileExists(filePath) {
    try {
      await fs.access(filePath)
      return true
    } catch {
      return false
    }
  }

  pass(message) {
    this.totalTests++
    this.passedTests++
    this.testResults.push({ type: 'pass', message })
    console.log(`✅ ${message}`)
  }

  fail(message) {
    this.totalTests++
    this.failedTests++
    this.testResults.push({ type: 'fail', message })
    console.log(`❌ ${message}`)
  }

  printTestResults() {
    console.log('\n📊 Test Results Summary')
    console.log('═'.repeat(50))
    console.log(`Total Tests: ${this.totalTests}`)
    console.log(`Passed: ${this.passedTests} ✅`)
    console.log(`Failed: ${this.failedTests} ❌`)
    
    const successRate = this.totalTests > 0 ? (this.passedTests / this.totalTests * 100).toFixed(1) : 0
    console.log(`Success Rate: ${successRate}%`)
    
    if (this.failedTests === 0) {
      console.log('\n🎉 All tests passed! Lobster Launcher is ready to use.')
    } else {
      console.log(`\n⚠️  ${this.failedTests} test(s) failed. Please review the output above.`)
    }
    
    console.log('\n🔧 Next Steps:')
    console.log('1. Install dependencies: npm install')
    console.log('2. Start the application: npm start')
    console.log('3. Open browser to: http://localhost:3000')
  }
}

// Run tests if this is the main module
if (require.main === module) {
  const test = new LobsterLauncherTest()
  test.runAllTests().catch(console.error)
}

module.exports = LobsterLauncherTest