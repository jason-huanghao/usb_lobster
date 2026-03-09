import React, { useState, useEffect } from 'react'
import ModeSelector from './components/ModeSelector'
import SystemInfo from './components/SystemInfo'
import USBStatus from './components/USBStatus'
import MigrationPanel from './components/MigrationPanel'
import './App.css'

function App() {
  const [deploymentMode, setDeploymentMode] = useState('detecting')
  const [systemInfo, setSystemInfo] = useState(null)
  const [usbStatus, setUsbStatus] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Detect system info and deployment mode
    detectSystem()
    detectUSB()
  }, [])

  const detectSystem = async () => {
    try {
      // Simulate system detection
      const mockSystemInfo = {
        ramGB: 16,
        os: 'macOS',
        platform: 'darwin',
        isArm: true
      }
      
      setSystemInfo(mockSystemInfo)
      setDeploymentMode(mockSystemInfo.ramGB >= 10 ? 'local' : 'cloud')
    } catch (error) {
      console.error('System detection failed:', error)
      setDeploymentMode('cloud')
    } finally {
      setLoading(false)
    }
  }

  const detectUSB = async () => {
    try {
      // Simulate USB detection
      const mockUSBStatus = {
        connected: true,
        path: '/Volumes/LobsterUSB',
        freeSpace: '32GB',
        hasDeps: true
      }
      setUsbStatus(mockUSBStatus)
    } catch (error) {
      console.error('USB detection failed:', error)
      setUsbStatus({ connected: false })
    }
  }

  const handleModeChange = (mode) => {
    setDeploymentMode(mode)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-4xl text-primary mb-4"></i>
          <p className="text-xl font-semibold">Detecting system configuration...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="root-container max-w-6xl mx-auto p-6 md:p-8">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
            🦞 Lobster Launcher
          </h1>
          <p className="text-gray-600 text-lg">
            Platform-native thin launcher with intelligent deployment modes
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <SystemInfo info={systemInfo} />
          <USBStatus status={usbStatus} />
          <ModeSelector 
            currentMode={deploymentMode} 
            onModeChange={handleModeChange}
          />
        </div>

        <MigrationPanel 
          mode={deploymentMode}
          systemInfo={systemInfo}
          usbStatus={usbStatus}
        />
      </div>
    </div>
  )
}

export default App