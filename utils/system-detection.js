const si = require('systeminformation')

/**
 * Detect system information and determine optimal deployment mode
 * @returns {Object} System information with deployment mode
 */
async function detectSystem() {
  try {
    const [osInfo, memInfo] = await Promise.all([
      si.osInfo(),
      si.mem()
    ])

    const totalRAMGB = Math.round(memInfo.total / (1024 * 1024 * 1024))
    const platform = osInfo.platform
    const distro = osInfo.distro
    const release = osInfo.release

    // Determine deployment mode based on RAM
    let deploymentMode
    if (totalRAMGB >= 10) {
      deploymentMode = 'local'
    } else if (totalRAMGB >= 8) {
      deploymentMode = 'hybrid'
    } else {
      deploymentMode = 'cloud'
    }

    // Check for ARM architecture
    const cpuInfo = await si.cpu()
    const isArm = cpuInfo.manufacturer === 'ARM' || 
                   cpuInfo.brand.includes('Apple') ||
                   cpuInfo.brand.includes('ARM')

    return {
      success: true,
      data: {
        ramGB: totalRAMGB,
        os: distro || platform,
        platform,
        release,
        isArm,
        deploymentMode,
        recommendedMode: deploymentMode,
        canRunLocally: totalRAMGB >= 10,
        canRunHybrid: totalRAMGB >= 8
      }
    }
  } catch (error) {
    console.error('System detection failed:', error)
    return {
      success: false,
      error: error.message,
      // Fallback to cloud mode if detection fails
      data: {
        ramGB: 0,
        os: 'Unknown',
        platform: 'unknown',
        deploymentMode: 'cloud',
        recommendedMode: 'cloud',
        canRunLocally: false,
        canRunHybrid: false
      }
    }
  }
}

/**
 * Validate if system can run in specified mode
 * @param {string} mode - Target deployment mode
 * @param {number} ramGB - Available RAM in GB
 * @returns {boolean} Whether the mode is compatible
 */
function validateMode(mode, ramGB) {
  switch (mode) {
    case 'local':
      return ramGB >= 10
    case 'hybrid':
      return ramGB >= 8
    case 'cloud':
      return true // Always available
    default:
      return false
  }
}

/**
 * Get mode requirements and capabilities
 * @param {string} mode - Deployment mode
 * @returns {Object} Mode specifications
 */
function getModeSpecifications(mode) {
  const modes = {
    local: {
      name: 'Local Mode',
      description: 'Full local execution with zero network requirements',
      minRAM: 10,
      networkRequired: false,
      features: [
        'Pre-installed dependencies on USB',
        'Zero network connectivity required',
        'Local-only execution',
        'Full performance optimization',
        'Instant startup',
        'Offline capable'
      ]
    },
    hybrid: {
      name: 'Hybrid Mode',
      description: 'Cloud-first with local fallback capabilities',
      minRAM: 8,
      maxRAM: 10,
      networkRequired: true,
      features: [
        'Primary cloud execution',
        'Local fallback available',
        'USB dependency sync',
        'Network-aware switching',
        'Balanced performance',
        'Graceful degradation'
      ]
    },
    cloud: {
      name: 'Cloud Mode',
      description: 'Cloud execution with optimized streaming',
      maxRAM: 8,
      networkRequired: true,
      features: [
        'Cloud-based execution',
        'Network connectivity required',
        'Streaming UI components',
        'Minimal local storage',
        'Auto-scaling resources',
        'Zero local dependencies'
      ]
    }
  }

  return modes[mode] || null
}

/**
 * Get optimal mode based on system capabilities and preferences
 * @param {Object} systemInfo - System information
 * @param {Object} preferences - User preferences
 * @returns {string} Optimal deployment mode
 */
function getOptimalMode(systemInfo, preferences = {}) {
  const { ramGB, canRunLocally, canRunHybrid } = systemInfo

  // User preference takes precedence if valid
  if (preferences.forceMode && validateMode(preferences.forceMode, ramGB)) {
    return preferences.forceMode
  }

  // Network availability preference
  if (preferences.offlineRequired && canRunLocally) {
    return 'local'
  }

  // Performance preference
  if (preferences.maxPerformance && canRunLocally) {
    return 'local'
  }

  // Storage preference
  if (preferences.minimalStorage) {
    return 'cloud'
  }

  // Default to system recommendation
  return systemInfo.recommendedMode
}

module.exports = {
  detectSystem,
  validateMode,
  getModeSpecifications,
  getOptimalMode
}