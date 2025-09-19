import React from 'react';

const EmptyState = () => {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-8 h-full flex items-center justify-center">
      <div className="text-center max-w-md">
        <div className="mx-auto w-16 h-16 rounded-full bg-primary-50 flex items-center justify-center">
          <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
        </div>
        <h3 className="mt-4 text-xl font-semibold text-gray-900">No document selected</h3>
        <p className="mt-2 text-gray-600">Upload a PDF on the left and select it to view analysis, recommendations, and extracted text.</p>
        <a href="#upload" className="inline-flex items-center mt-4 px-4 py-2 rounded-md bg-primary-600 text-white font-medium hover:bg-primary-700">Upload a PDF</a>
      </div>
    </div>
  );
};

export default EmptyState;
