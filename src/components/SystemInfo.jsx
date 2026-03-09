import React from 'react'
import './SystemInfo.css'

const SystemInfo = ({ info }) => {
  if (!info) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-center h-32">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-2xl text-primary mb-2"></i>
            <p className="text-sm text-gray-600">Detecting system...</p>
          </div>
        </div>
      </div>
    )
  }

  const getRAMStatus = (ramGB) => {
    if (ramGB >= 10) return { color: 'text-green-600', bg: 'bg-green-100', text: 'Excellent' }
    if (ramGB >= 8) return { color: 'text-yellow-600', bg: 'bg-yellow-100', text: 'Good' }
    return { color: 'text-orange-600', bg: 'bg-orange-100', text: 'Limited' }
  }

  const ramStatus = getRAMStatus(info.ramGB)

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">
        <i className="fas fa-laptop mr-2"></i>
        System Information
      </h3>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-microchip text-blue-600"></i>
            </div>
            <span className="text-gray-700 font-medium">OS</span>
          </div>
          <span className="text-gray-800 font-semibold">{info.os}</span>
        </div>

        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <i className="fas fa-memory text-purple-600"></i>
            </div>
            <span className="text-gray-700 font-medium">RAM</span>
          </div>
          <div className="text-right">
            <span className="text-gray-800 font-semibold block">{info.ramGB} GB</span>
            <span className={`text-xs px-2 py-1 rounded-full ${ramStatus.bg} ${ramStatus.color}`}>
              {ramStatus.text}
            </span>
          </div>
        </div>

        {info.isArm !== undefined && (
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="fas fa-cube text-green-600"></i>
              </div>
              <span className="text-gray-700 font-medium">Architecture</span>
            </div>
            <span className="text-gray-800 font-semibold">
              {info.isArm ? 'ARM64' : 'x64'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export default SystemInfo