import React from 'react'
import './USBStatus.css'

const USBStatus = ({ status }) => {
  if (!status) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <div className="flex items-center justify-center h-32">
          <div className="text-center">
            <i className="fas fa-spinner fa-spin text-2xl text-primary mb-2"></i>
            <p className="text-sm text-gray-600">Detecting USB...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">
        <i className="fas fa-usb mr-2"></i>
        USB Status
      </h3>
      
      <div className="space-y-4">
        <div className={`flex items-center space-x-3 p-3 rounded-lg ${
          status.connected ? 'bg-green-50' : 'bg-red-50'
        }`}>
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            status.connected ? 'bg-green-100' : 'bg-red-100'
          }`}>
            <i className={`fas ${status.connected ? 'fa-plug' : 'fa-plug-circle-xmark'} ${
              status.connected ? 'text-green-600' : 'text-red-600'
            }`}></i>
          </div>
          <div>
            <h4 className={`font-semibold ${status.connected ? 'text-green-700' : 'text-red-700'}`}>
              {status.connected ? 'USB Connected' : 'USB Not Connected'}
            </h4>
            <p className={`text-sm ${status.connected ? 'text-green-600' : 'text-red-600'}`}>
              {status.connected ? 'Drive detected successfully' : 'Please connect USB drive'}
            </p>
          </div>
          {status.connected && (
            <i className="fas fa-circle text-green-500 text-sm ml-auto status-indicator"></i>
          )}
        </div>

        {status.connected && (
          <>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-hdd text-blue-600"></i>
                </div>
                <span className="text-gray-700 font-medium">Path</span>
              </div>
              <span className="text-gray-800 font-semibold text-sm truncate ml-2">
                {status.path}
              </span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-database text-purple-600"></i>
                </div>
                <span className="text-gray-700 font-medium">Free Space</span>
              </div>
              <span className="text-gray-800 font-semibold">{status.freeSpace}</span>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                  status.hasDeps ? 'bg-green-100' : 'bg-yellow-100'
                }`}>
                  <i className={`fas fa-box ${
                    status.hasDeps ? 'text-green-600' : 'text-yellow-600'
                  }`}></i>
                </div>
                <span className="text-gray-700 font-medium">Dependencies</span>
              </div>
              <span className={`font-semibold ${
                status.hasDeps ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {status.hasDeps ? 'Pre-installed' : 'Not found'}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default USBStatus