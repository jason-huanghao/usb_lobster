const express = require('express')
const path = require('path')
const cors = require('cors')
const app = express()

app.use(cors())
app.use(express.json())

// Serve static files from the React app
app.use(express.static(path.join(__dirname, 'dist')))

// API endpoints
app.get('/api/system-info', (req, res) => {
  // Mock system info - in real app, use systeminformation
  res.json({
    ramGB: 16,
    os: 'macOS',
    platform: 'darwin',
    isArm: true,
    deploymentMode: 'local'
  })
})

app.get('/api/usb-status', (req, res) => {
  // Mock USB status - in real app, use usb-detection
  res.json({
    connected: true,
    path: '/Volumes/LobsterUSB',
    freeSpace: '32GB',
    hasDeps: true,
    lastActivity: new Date().toISOString()
  })
})

app.post('/api/migrate', (req, res) => {
  const { direction, source, destination } = req.body
  // Implement migration logic here
  res.json({
    success: true,
    message: `Migration from ${source} to ${destination} completed`,
    timestamp: new Date().toISOString()
  })
})

app.get('/api/launchers', (req, res) => {
  res.json({
    macos: {
      name: '启动龙虾.app',
      path: '/launchers/macos/启动龙虾.app',
      type: 'macOS Application',
      size: '4.2MB'
    },
    windows: {
      name: '启动龙虾.vbs',
      path: '/launchers/windows/启动龙虾.vbs',
      type: 'Windows Script',
      size: '2.1KB'
    }
  })
})

// Handles any requests that don't match the ones above
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'))
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})