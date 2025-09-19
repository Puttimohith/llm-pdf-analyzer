import React from 'react';

const Stat = ({ label, value, subtext, color }) => (
  <div className="bg-white rounded-xl shadow-sm border p-5">
    <p className="text-sm text-gray-500">{label}</p>
    <p className="mt-1 text-2xl font-bold text-gray-900">{value}</p>
    {subtext && (
      <p className={`mt-1 text-xs ${color}`}>{subtext}</p>
    )}
  </div>
);

const StatsBar = ({ documents, selectedDocument, analysis }) => {
  const totalDocs = documents?.length || 0;
  const analyzed = analysis ? 1 : 0;
  const type = analysis?.document_type || '—';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      <Stat label="Total Documents" value={totalDocs} subtext={totalDocs > 0 ? 'Keep analyzing to get insights' : 'Upload your first PDF'} color="text-primary-600" />
      <Stat label="Current Status" value={analysis ? 'Analyzed' : selectedDocument ? 'Ready to analyze' : 'No selection'} subtext={selectedDocument ? selectedDocument.filename : ''} color="text-emerald-600" />
      <Stat label="Detected Type" value={type.toUpperCase()} subtext={analysis ? `Confidence ${(analysis.confidence * 100).toFixed(0)}%` : '—'} color="text-purple-600" />
    </div>
  );
};

export default StatsBar;
