import React from 'react';

const LoadingOverlay = ({ show, text = 'Processing...' }) => {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-lg px-6 py-4 border dark:border-gray-800 flex items-center space-x-3">
        <svg className="animate-spin w-5 h-5 text-primary-600" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        <span className="text-sm font-medium text-gray-900 dark:text-gray-100">{text}</span>
      </div>
    </div>
  );
};

export default LoadingOverlay;

