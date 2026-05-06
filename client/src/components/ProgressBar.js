import React from 'react';

const ProgressBar = () => {
  return (
    <div className="mt-6">
      <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full animate-pulse" style={{ width: '100%' }}></div>
      </div>
      <div className="flex justify-between items-center mt-3">
        <p className="text-sm text-gray-600">Converting your files...</p>
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent"></div>
          <span className="text-sm text-blue-600 font-medium">Processing</span>
        </div>
      </div>
    </div>
  );
};

export default ProgressBar;