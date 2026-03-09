import React from 'react'
import './ModeSelector.css'

const ModeSelector = ({ currentMode, onModeChange }) => {
  const modes = [
    {
      id: 'local',
      title: 'Local Mode',
      description: '≥10GB RAM - Full local execution',
      icon: 'fa-desktop',
      color: 'text-green-600',
      bg: 'bg-green-100',
      minRam: 10
    },
    {
      id: 'hybrid',
      title: 'Hybrid Mode',
      description: '8-10GB RAM - Cloud-first, local fallback',
      icon: 'fa-cloud-sun',
      color: 'text-yellow-600',
      bg: 'bg-yellow-100',
      minRam: 8,
      maxRam: 10
    },
    {
      id: 'cloud',
      title: 'Cloud Mode',
      description: '<8GB RAM - Cloud execution only',
      icon: 'fa-cloud',
      color: 'text-blue-600',
      bg: 'bg-blue-100',
      maxRam: 8
    }
  ]

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">
        <i className="fas fa-cog mr-2"></i>
        Deployment Mode
      </h3>
      
      <div className="space-y-3">
        {modes.map((mode) => {
          const isCompatible = currentMode === 'detecting' || 
            (mode.id === 'local' && currentMode === 'local') ||
            (mode.id === 'hybrid' && currentMode === 'hybrid') ||
            (mode.id === 'cloud' && currentMode === 'cloud')
          
          return (
            <div
              key={mode.id}
              className={`mode-card p-4 rounded-lg cursor-pointer transition-all ${
                currentMode === mode.id ? 'selected' : ''
              } ${!isCompatible ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={() => isCompatible && onModeChange(mode.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-lg ${mode.bg} flex items-center justify-center`}>
                    <i className={`fas ${mode.icon} ${mode.color} text-lg`}></i>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">{mode.title}</h4>
                    <p className="text-sm text-gray-600">{mode.description}</p>
                  </div>
                </div>
                {currentMode === mode.id && (
                  <i className="fas fa-check-circle text-primary text-xl"></i>
                )}
              </div>
            </div>
          )
        })}
      </div>
      
      {currentMode === 'detecting' && (
        <div className="mt-4 p-3 bg-gray-100 rounded-lg">
          <p className="text-sm text-gray-600">
            <i className="fas fa-spinner fa-spin mr-2"></i>
            Detecting optimal mode based on your system...
          </p>
        </div>
      )}
    </div>
  )
}

export default ModeSelector