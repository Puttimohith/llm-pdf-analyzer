import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DocumentUpload from './components/DocumentUpload';
import DocumentList from './components/DocumentList';
import DocumentAnalysis from './components/DocumentAnalysis';
import Header from './components/Header';
import StatsBar from './components/StatsBar';
import EmptyState from './components/EmptyState';
import LoadingOverlay from './components/LoadingOverlay';
import { useToast } from './components/ToastProvider';

const API_BASE_URL = 'http://localhost:8000';

function App() {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const { notify } = useToast();

  // Fetch documents on component mount
  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/documents`);
      setDocuments(response.data);
    } catch (error) {
      console.error('Error fetching documents:', error);
    }
  };

  const handleDocumentUpload = async (file) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Refresh documents list
      await fetchDocuments();
      
      // Select the newly uploaded document
      setSelectedDocument(response.data);
      setAnalysis(null);
      
      return response.data;
    } catch (error) {
      console.error('Error uploading document:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeDocument = async (docId) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/analyze/${docId}`);
      setAnalysis(response.data.analysis);
    } catch (error) {
      console.error('Error analyzing document:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDocument = async (docId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/documents/${docId}`);
      setSelectedDocument(response.data);
      setAnalysis(null);
    } catch (error) {
      console.error('Error fetching document:', error);
    }
  };

  const handleDeleteDocument = async (doc) => {
    if (!doc) return;
    const confirmDelete = window.confirm(`Delete ${doc.filename}? This cannot be undone.`);
    if (!confirmDelete) return;
    setLoading(true);
    try {
      await axios.delete(`${API_BASE_URL}/documents/${doc.id}`);
      await fetchDocuments();
      setSelectedDocument(null);
      setAnalysis(null);
    } catch (error) {
      console.error('Error deleting document:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) root.classList.add('dark'); else root.classList.remove('dark');
  }, [isDark]);

  const handleToggleDark = () => setIsDark(v => !v);

  const handleExport = () => {
    if (!analysis) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(analysis, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute("href", dataStr);
    dlAnchorElem.setAttribute("download", `analysis_${selectedDocument?.id || 'document'}.json`);
    dlAnchorElem.click();
    notify({ title: 'Exported', message: 'Analysis JSON downloaded.' });
  };

  const handleCopyRecs = async () => {
    if (!analysis) return;
    const recs = [
      ...(analysis.recommendations?.critical || []).map(r => `CRITICAL: ${r}`),
      ...(analysis.recommendations?.optional || []).map(r => `OPTIONAL: ${r}`),
    ].join('\n');
    try { await navigator.clipboard.writeText(recs || ''); } catch {}
    if (recs) notify({ title: 'Copied', message: 'Recommendations copied to clipboard.' });
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-gray-950' : 'bg-gray-50'}`}>
      <LoadingOverlay show={loading} text={analysis ? 'Analyzing…' : 'Uploading…'} />
      <Header onToggleDark={handleToggleDark} isDark={isDark} onExport={handleExport} onCopyRecs={handleCopyRecs} />
      
      <main className="container mx-auto px-4 py-8 -mt-8">
        <StatsBar documents={documents} selectedDocument={selectedDocument} analysis={analysis} />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Upload and Document List */}
          <div className="lg:col-span-1 space-y-6">
            <DocumentUpload 
              onUpload={handleDocumentUpload}
              loading={loading}
            />
            
            <DocumentList
              documents={documents}
              selectedDocument={selectedDocument}
              onSelectDocument={handleSelectDocument}
            />
          </div>

          {/* Right Column - Document Analysis */}
          <div className="lg:col-span-2">
            {selectedDocument ? (
              <DocumentAnalysis
                document={selectedDocument}
                analysis={analysis}
                onAnalyze={handleAnalyzeDocument}
                loading={loading}
                onDelete={handleDeleteDocument}
              />
            ) : (
              <EmptyState />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
