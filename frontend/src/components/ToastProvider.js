import React from 'react';

const ToastCtx = React.createContext({ notify: () => {} });

export const useToast = () => React.useContext(ToastCtx);

let idCounter = 0;

const Toast = ({ t, onClose }) => (
  <div className={`pointer-events-auto w-full max-w-sm overflow-hidden rounded-lg shadow-lg ring-1 ring-black ring-opacity-5 ${t.type === 'error' ? 'bg-rose-600 text-white' : 'bg-white text-gray-900'}`}>
    <div className="p-4">
      <div className="flex items-start">
        <div className="flex-1">
          <p className="text-sm font-medium">{t.title}</p>
          {t.message && <p className="mt-1 text-sm opacity-80">{t.message}</p>}
        </div>
        <button onClick={() => onClose(t.id)} className="ml-4 text-sm opacity-70 hover:opacity-100">✕</button>
      </div>
    </div>
  </div>
);

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = React.useState([]);

  const notify = (options) => {
    const t = { id: ++idCounter, timeout: 3000, type: 'info', ...options };
    setToasts((prev) => [...prev, t]);
    if (t.timeout) setTimeout(() => dismiss(t.id), t.timeout);
  };

  const dismiss = (id) => setToasts((prev) => prev.filter(t => t.id !== id));

  return (
    <ToastCtx.Provider value={{ notify }}>
      {children}
      <div className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 z-50">
        <div className="w-full flex flex-col items-center space-y-3">
          {toasts.map(t => <Toast key={t.id} t={t} onClose={dismiss} />)}
        </div>
      </div>
    </ToastCtx.Provider>
  );
};

export default ToastProvider;

