// Mock USB detection for testing (usb-detection requires native compilation)
// In production, uncomment: const usb = require('usb-detection')
const usb = {
  on: (event, handler) => {
    // Mock event handler
    console.log(`[USB Mock] Monitoring ${event} events`)
  },
  removeAllListeners: () => {
    // Mock cleanup
    console.log('[USB Mock] Removed all listeners')
  }
}
/**
 * USB drive management and detection
 */
class USBManager {
  constructor() {
    this.connectedDevices = new Map()
    this.eventHandlers = new Map()
    this.isMonitoring = false
    
    // Default USB identifiers to look for
    this.USBIdentifiers = [
      'LOBSTER',
      'Lobster Launcher',
      'LAUNCHER',
      'LOBSTER-USB'
    ]
  }

  /**
   * Start monitoring USB devices
   */
  startMonitoring() {
    if (this.isMonitoring) return
    
    this.isMonitoring = true
    
    usb.on('add', (device) => {
      this.handleUSBDeviceAdded(device)
    })
    
    usb.on('remove', (device) => {
      this.handleUSBDeviceRemoved(device)
    })
    
    // Initial scan
    this.scanConnectedDevices()
  }

  /**
   * Stop monitoring USB devices
   */
  stopMonitoring() {
    this.isMonitoring = false
    usb.removeAllListeners()
  }

  /**
   * Scan for currently connected USB devices
   */
  async scanConnectedDevices() {
    try {
      const devices = await usb.find()
      for (const device of devices) {
        if (!this.connectedDevices.has(device.deviceDescriptor.idVendor)) {
          await this.handleUSBDeviceAdded(device)
        }
      }
    } catch (error) {
      console.error('USB scan failed:', error)
    }
  }

  /**
   * Handle USB device added
   */
  async handleUSBDeviceAdded(device) {
    try {
      const usbInfo = await this.analyzeUSBDevice(device)
      
      if (usbInfo.isLauncherDevice) {
        this.connectedDevices.set(usbInfo.id, usbInfo)
        this.emit('deviceAdded', usbInfo)
      }
    } catch (error) {
      console.error('Error handling USB device added:', error)
    }
  }

  /**
   * Handle USB device removed
   */
  async handleUSBDeviceRemoved(device) {
    try {
      const deviceInfo = this.connectedDevices.get(device.deviceDescriptor.idVendor)
      if (deviceInfo) {
        this.connectedDevices.delete(device.deviceDescriptor.idVendor)
        this.emit('deviceRemoved', deviceInfo)
      }
    } catch (error) {
      console.error('Error handling USB device removed:', error)
    }
  }

  /**
   * Analyze USB device to determine if it's a launcher device
   */
  async analyzeUSBDevice(device) {
    try {
      // Basic device info
      const deviceInfo = {
        id: device.deviceDescriptor.idVendor,
        vendorId: device.deviceDescriptor.idVendor,
        productId: device.deviceDescriptor.idProduct,
        manufacturer: device.deviceDescriptor.iManufacturer || 'Unknown',
        product: device.deviceDescriptor.iProduct || 'Unknown',
        serialNumber: device.deviceDescriptor.iSerialNumber || 'Unknown'
      }

      // Check if this matches our launcher devices
      const isLauncherDevice = this.checkIsLauncherDevice(deviceInfo)
      
      // Get filesystem path if mounted
      if (deviceInfo.manufacturer.includes('LOBSTER') || 
          deviceInfo.product.includes('Launcher')) {
        const fsPath = await this.getDeviceMountPath(device)
        if (fsPath) {
          deviceInfo.fsPath = fsPath
          deviceInfo.hasDeps = await this.checkDependencies(fsPath)
          deviceInfo.freeSpace = await this.getFreeSpace(fsPath)
        }
      }

      return {
        ...deviceInfo,
        isLauncherDevice,
        connectedAt: new Date(),
        lastActivity: new Date()
      }
    } catch (error) {
      console.error('Error analyzing USB device:', error)
      return null
    }
  }

  /**
   * Check if device is a launcher device
   */
  checkIsLauncherDevice(deviceInfo) {
    const checkStr = `${deviceInfo.manufacturer} ${deviceInfo.product}`.toUpperCase()
    return this.USBIdentifiers.some(identifier => 
      checkStr.includes(identifier)
    ) || (
      deviceInfo.productId === 0x1234 && // Example product ID
      deviceInfo.vendorId === 0x4567    // Example vendor ID
    )
  }

  /**
   * Get device mount path
   */
  async getDeviceMountPath(device) {
    // This would typically require platform-specific filesystem checks
    // For now, return common USB mount paths
    const commonPaths = [
      '/Volumes/LobsterUSB',
      '/Volumes/LOBSTER',
      '/media/user/Lobster',
      '/mnt/lobster',
      '/usb/lobster'
    ]
    
    // Check if any of these paths exist (mock implementation)
    // In real implementation, use fs.existsSync or similar
    for (const path of commonPaths) {
      // Mock implementation - in real app, check if path exists
      if (path.includes('Lobster')) {
        return path
      }
    }
    
    return null
  }

  /**
   * Check if USB has required dependencies
   */
  async checkDependencies(usbPath) {
    try {
      // Mock dependency check
      // In real implementation, check for specific files/directories
      const requiredPaths = [
        `${usbPath}/dependencies`,
        `${usbPath}/launchers`,
        `${usbPath}/config.json`
      ]
      
      // Simulate check
      return Math.random() > 0.3 // 70% chance dependencies exist
    } catch (error) {
      console.error('Error checking USB dependencies:', error)
      return false
    }
  }

  /**
   * Get free space on USB drive
   */
  async getFreeSpace(usbPath) {
    try {
      // Mock free space calculation
      // In real implementation, use system-specific commands
      const freeSpaceBytes = Math.floor(Math.random() * 50 * 1024 * 1024 * 1024) // 0-50GB
      const freeSpaceGB = (freeSpaceBytes / (1024 * 1024 * 1024)).toFixed(1)
      
      return `${freeSpaceGB}GB`
    } catch (error) {
      console.error('Error getting free space:', error)
      return 'Unknown'
    }
  }

  /**
   * Get all connected USB devices
   */
  getConnectedDevices() {
    return Array.from(this.connectedDevices.values())
  }

  /**
   * Get specific USB device by ID
   */
  getDeviceById(deviceId) {
    return this.connectedDevices.get(deviceId)
  }

  /**
   * Check if USB device with launcher is connected
   */
  hasLauncherDevice() {
    return Array.from(this.connectedDevices.values()).some(
      device => device.isLauncherDevice
    )
  }

  /**
   * Get best USB launcher device (connected)
   */
  getBestLauncherDevice() {
    const launcherDevices = Array.from(this.connectedDevices.values()).filter(
      device => device.isLauncherDevice && device.fsPath
    )
    
    return launcherDevices.length > 0 ? launcherDevices[0] : null
  }

  /**
   * Event handling
   */
  on(event, handler) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set())
    }
    this.eventHandlers.get(event).add(handler)
  }

  off(event, handler) {
    if (this.eventHandlers.has(event)) {
      this.eventHandlers.get(event).delete(handler)
    }
  }

  emit(event, data) {
    if (this.eventHandlers.has(event)) {
      this.eventHandlers.get(event).forEach(handler => {
        try {
          handler(data)
        } catch (error) {
          console.error(`Error in USB event handler for ${event}:`, error)
        }
      })
    }
  }
}

// Create singleton instance
const usbManager = new USBManager()

module.exports = usbManager