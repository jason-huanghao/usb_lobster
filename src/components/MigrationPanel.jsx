import React from 'react'
import './MigrationPanel.css'

const MigrationPanel = ({ mode, systemInfo, usbStatus }) => {
  const getMigrationConfig = () => {
    switch (mode) {
      case 'local':
        return {
          title: 'Local Mode',
          description: 'All dependencies run locally with zero network requirements',
          features: [
            'Pre-installed dependencies on USB',
            'Zero network connectivity required',
            'Local-only execution',
            'Full performance optimization'
          ],
          icon: 'fa-desktop',
          color: 'text-green-600'
        }
      case 'hybrid':
        return {
          title: 'Hybrid Mode',
          description: 'Cloud-first with local fallback capabilities',
          features: [
            'Primary cloud execution',
            'Local fallback available',
            'USB dependency sync',
            'Network-aware switching'
          ],
          icon: 'fa-cloud-sun',
          color: 'text-yellow-600'
        }
      case 'cloud':
        return {
          title: 'Cloud Mode',
          description: 'Cloud execution with optimized streaming',
          features: [
            'Cloud-based execution',
            'Network connectivity required',
            'Streaming UI components',
            'Minimal local storage'
          ],
          icon: 'fa-cloud',
          color: 'text-blue-600'
        }
      default:
        return null
    }
  }

  const config = getMigrationConfig()

  if (!config) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-center h-32">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-2xl text-primary mb-2"></i>
            <p className="text-sm text-gray-600">Loading migration configuration...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg lg:col-span-3">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className={`w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center`}>
            <i className={`fas ${config.icon} ${config.color} text-xl`}></i>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-800">{config.title}</h3>
            <p className="text-gray-600">{config.description}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">Mode:</span>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            mode === 'local' ? 'bg-green-100 text-green-700' :
            mode === 'hybrid' ? 'bg-yellow-100 text-yellow-700' :
            'bg-blue-100 text-blue-700'
          }`}>
            {mode.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-gray-800">
            <i className="fas fa-star mr-2 text-yellow-500"></i>
            Key Features
          </h4>
          <ul className="space-y-2">
            {config.features.map((feature, index) => (
              <li key={index} className="flex items-start space-x-2">
                <i className="fas fa-check-circle text-green-500 mt-0.5"></i>
                <span className="text-gray-700">{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-gray-800">
            <i className="fas fa-exchange-alt mr-2 text-blue-500"></i>
            Migration Options
          </h4>
          
          <div className="space-y-3">
            <div className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-800">Host → USB</h5>
                <i className="fas fa-arrow-right text-gray-400"></i>
              </div>
              <p className="text-sm text-gray-600">Export settings and data to USB drive</p>
            </div>

            <div className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-800">USB → Host</h5>
                <i className="fas fa-arrow-left text-gray-400"></i>
              </div>
              <p className="text-sm text-gray-600">Import settings and data from USB drive</p>
            </div>

            <div className="p-4 border border-gray-200 rounded-lg hover:border-primary hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium text-gray-800">Synchronize</h5>
                <i className="fas fa-sync text-gray-400"></i>
              </div>
              <p className="text-sm text-gray-600">Bidirectional sync between host and USB</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="flex flex-wrap gap-4">
          <button className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-orange-600 transition-colors font-medium">
            <i className="fas fa-download mr-2"></i>
            Export to USB
          </button>
          <button className="px-6 py-2 bg-secondary text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
            <i className="fas fa-upload mr-2"></i>
            Import from USB
          </button>
          <button className="px-6 py-2 bg-accent text-gray-800 rounded-lg hover:bg-orange-100 transition-colors font-medium">
            <i className="fas fa-sync mr-2"></i>
            Sync Now
          </button>
        </div>
      </div>
    </div>
  )
}

export default MigrationPanel