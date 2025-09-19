import React from 'react';

const DocumentList = ({ documents, selectedDocument, onSelectDocument }) => {
  const [query, setQuery] = React.useState('');
  const filtered = (documents || []).filter(doc => (doc.filename || '').toLowerCase().includes(query.toLowerCase()));
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="card">
      <div className="p-4 border-b dark:border-gray-800">
        <h2 className="text-lg font-semibold text-gray-900">
          Documents ({documents.length})
        </h2>
        <div className="mt-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by filename..."
            className="w-full px-3 py-2 rounded-md bg-gray-50 border focus:ring-2 focus:ring-primary-500 focus:outline-none dark:bg-gray-900 dark:border-gray-800 dark:text-gray-100"
          />
        </div>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            <p>No documents uploaded yet</p>
            <p className="text-sm mt-1">Upload a PDF to get started</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filtered.map((doc) => (
              <div
                key={doc.id}
                onClick={() => onSelectDocument(doc.id)}
                className={`p-4 cursor-pointer transition-colors hover:bg-gray-50 ${
                  selectedDocument && selectedDocument.id === doc.id
                    ? 'bg-primary-50 border-r-4 border-primary-500'
                    : ''
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-red-100 rounded flex items-center justify-center">
                      <svg className="w-4 h-4 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {doc.filename}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(doc.created_at)}
                    </p>
                  </div>
                  
                  {selectedDocument && selectedDocument.id === doc.id && (
                    <div className="flex-shrink-0">
                      <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentList;
