import React from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const AnalysisHistoryDrawer = ({ docId, open, onClose }) => {
  const [items, setItems] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (!open || !docId) return;
    const run = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API_BASE_URL}/analyses/${docId}`);
        setItems(res.data || []);
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [open, docId]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full sm:w-[480px] bg-white dark:bg-gray-950 border-l dark:border-gray-800 shadow-xl">
        <div className="p-4 border-b dark:border-gray-800 flex items-center justify-between">
          <h3 className="text-lg font-semibold">Analysis History</h3>
          <button onClick={onClose} className="text-sm opacity-70 hover:opacity-100">Close</button>
        </div>
        <div className="p-4 space-y-3 overflow-y-auto h-full">
          {loading && <p className="text-sm text-gray-500">Loading…</p>}
          {!loading && items.length === 0 && (
            <p className="text-sm text-gray-500">No analyses yet. Run an analysis to see history.</p>
          )}
          {items.map((it) => (
            <div key={it.id} className="border dark:border-gray-800 rounded-lg p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">{new Date(it.created_at).toLocaleString()}</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-800">
                  {it.result_json?.document_type?.toUpperCase?.() || '—'}
                </span>
              </div>
              <div className="mt-2">
                <pre className="text-xs max-h-40 overflow-auto bg-gray-50 dark:bg-gray-900 p-2 rounded">{JSON.stringify(it.result_json, null, 2)}</pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalysisHistoryDrawer;

