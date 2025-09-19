import React from 'react';
import AnalysisHistoryDrawer from './AnalysisHistoryDrawer';
import { useToast } from './ToastProvider';

const DocumentAnalysis = ({ document, analysis, onAnalyze, loading, onDelete }) => {
  const { notify } = useToast();

  const [historyOpen, setHistoryOpen] = React.useState(false);

  const handleAnalyze = async () => {
    try {
      await onAnalyze(document.id);
      notify({ title: 'Analysis complete', message: 'Results are now available.' });
    } catch (error) {
      notify({ title: 'Failed to analyze', message: error?.message || 'Unknown error', type: 'error' });
    }
  };

  const getDocumentTypeColor = (type) => {
    switch (type) {
      case 'contract':
        return 'bg-blue-100 text-blue-800';
      case 'invoice':
        return 'bg-green-100 text-green-800';
      case 'report':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getFieldStatusColor = (field) => {
    if (field.found) return 'text-green-600';
    if (field.partial) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getFieldStatusIcon = (field) => {
    if (field.found) return (
      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-100 text-emerald-700 text-xs">✓</span>
    );
    if (field.partial) return (
      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 text-amber-700 text-xs">!</span>
    );
    return (
      <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-rose-100 text-rose-700 text-xs">✗</span>
    );
  };

  const handleCopyText = async () => {
    try { await navigator.clipboard.writeText(document.text || ''); notify({ title: 'Copied', message: 'Extracted text copied to clipboard.' }); } catch {}
  };

  const handleDownloadText = () => {
    const blob = new Blob([document.text || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${document.filename || 'document'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    notify({ title: 'Download started', message: 'Text file is downloading.' });
  };

  return (
    <div className="space-y-6">
      {/* Document Info */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Document Analysis
          </h2>
          <div className="flex items-center gap-2">
            {!analysis && (
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  'Analyze Document'
                )}
              </button>
            )}
            <button onClick={handleCopyText} className="inline-flex items-center px-3 py-2 text-sm rounded-md bg-gray-100 hover:bg-gray-200">Copy Text</button>
            <button onClick={handleDownloadText} className="inline-flex items-center px-3 py-2 text-sm rounded-md bg-gray-100 hover:bg-gray-200">Download .txt</button>
            <button onClick={() => setHistoryOpen(true)} className="inline-flex items-center px-3 py-2 text-sm rounded-md bg-gray-100 hover:bg-gray-200">History</button>
            <button onClick={() => onDelete?.(document)} className="inline-flex items-center px-3 py-2 text-sm rounded-md bg-rose-600 text-white hover:bg-rose-700">Delete</button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-2">Filename</h3>
            <p className="text-sm text-gray-900">{document.filename}</p>
          </div>

          {analysis && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Document Type</h3>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDocumentTypeColor(analysis.document_type)}`}>
                  {analysis.document_type.charAt(0).toUpperCase() + analysis.document_type.slice(1)}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Confidence</h3>
                <p className={`text-sm font-medium ${getConfidenceColor(analysis.confidence)}`}>
                  {(analysis.confidence * 100).toFixed(1)}%
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Analysis Results */}
      {analysis && (
        <>
          {/* Missing Fields */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Field Analysis
            </h3>
            
            <div className="space-y-3">
              {Object.entries(analysis.missing_fields).map(([fieldName, field]) => (
                <div key={fieldName} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                  <div className="flex items-center space-x-3">
                    {getFieldStatusIcon(field)}
                    <div>
                      <p className="text-sm font-medium text-gray-900 capitalize">
                        {fieldName.replace('_', ' ')}
                      </p>
                      {field.location && (
                        <p className="text-xs text-gray-500">
                          Found at: {field.location}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xs font-medium ${getFieldStatusColor(field)}`}>
                      {field.found ? 'Complete' : field.partial ? 'Partial' : 'Missing'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white rounded-lg shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recommendations
            </h3>
            
            <div className="space-y-4">
              {analysis.recommendations.critical && analysis.recommendations.critical.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-red-700 mb-2 flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Critical Issues
                  </h4>
                  <ul className="space-y-2">
                    {analysis.recommendations.critical.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-red-500 mt-1">•</span>
                        <span className="text-sm text-gray-700">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.recommendations.optional && analysis.recommendations.optional.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-yellow-700 mb-2 flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Optional Improvements
                  </h4>
                  <ul className="space-y-2">
                    {analysis.recommendations.optional.map((rec, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <span className="text-yellow-500 mt-1">•</span>
                        <span className="text-sm text-gray-700">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Extracted Text */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Extracted Text
        </h3>
        <div className="max-h-96 overflow-y-auto bg-gray-50 rounded-lg p-4">
          <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono">
            {document.text}
          </pre>
        </div>
      </div>
      <AnalysisHistoryDrawer docId={document.id} open={historyOpen} onClose={() => setHistoryOpen(false)} />
    </div>
  );
};

export default DocumentAnalysis;
