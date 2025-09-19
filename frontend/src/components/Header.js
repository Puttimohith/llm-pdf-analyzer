import React from 'react';

const Header = ({ onToggleDark, isDark, onExport, onCopyRecs }) => {
  return (
    <header className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-primary-600 via-primary-500 to-blue-500" />
      <div className="relative container mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-white/20 text-white ring-1 ring-white/30">
              Real-time PDF insights
            </div>
            <h1 className="mt-3 text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              LLM Document Analyzer
            </h1>
            <p className="mt-2 text-white/90">
              Upload PDFs, classify them instantly, and get actionable recommendations.
            </p>
          </div>
          <div className="mt-6 md:mt-0 flex items-center space-x-3">
            <div className="flex items-center bg-white/10 backdrop-blur px-3 py-2 rounded-lg ring-1 ring-white/20">
              <span className="w-2 h-2 bg-emerald-400 rounded-full mr-2"></span>
              <span className="text-sm text-white">Service Ready</span>
            </div>
            <button
              onClick={onToggleDark}
              className="inline-flex items-center px-3 py-2 rounded-md bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20"
              aria-label="Toggle dark mode"
            >
              {isDark ? '🌙' : '☀️'}
            </button>
            <div className="hidden md:flex items-center space-x-2">
              <button onClick={onCopyRecs} className="inline-flex items-center px-3 py-2 rounded-md bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/20">Copy Recs</button>
              <button onClick={onExport} className="inline-flex items-center px-3 py-2 rounded-md bg-white text-primary-700 font-semibold shadow-sm hover:shadow-md transition">Export JSON</button>
            </div>
            <a
              href="#upload"
              className="inline-flex items-center px-4 py-2 rounded-md bg-white text-primary-700 font-semibold shadow-sm hover:shadow-md transition"
            >
              Upload PDF
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
