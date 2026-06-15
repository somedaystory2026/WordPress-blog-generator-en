'use client';

import { useState } from 'react';

interface ArticlePanelProps {
  html: string;
  label: string;
  index: number;
}

export default function ArticlePanel({ html, label, index }: ArticlePanelProps) {
  const [copied, setCopied] = useState(false);
  const [view, setView] = useState<'code' | 'preview'>('code');

  const handleCopy = async () => {
    await navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${label.replace(/\s/g, '_')}_${index + 1}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* View toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setView('code')}
          className={`px-4 py-1.5 rounded-lg text-sm border transition ${
            view === 'code'
              ? 'bg-violet-600 text-white border-violet-600'
              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
          }`}
        >
          HTML Code
        </button>
        <button
          onClick={() => setView('preview')}
          className={`px-4 py-1.5 rounded-lg text-sm border transition ${
            view === 'preview'
              ? 'bg-violet-600 text-white border-violet-600'
              : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
          }`}
        >
          Preview
        </button>
      </div>

      {/* Code view */}
      {view === 'code' && (
        <textarea
          readOnly
          value={html}
          className="w-full h-96 p-3 font-mono text-xs bg-gray-50 border border-gray-200 rounded-xl resize-y leading-relaxed text-gray-700 focus:outline-none"
        />
      )}

      {/* Preview */}
      {view === 'preview' && (
        <iframe
          srcDoc={html}
          className="w-full h-[600px] border border-gray-200 rounded-xl bg-white"
          sandbox="allow-same-origin"
          title={`${label} Preview`}
        />
      )}

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-4 py-2 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition text-gray-700"
        >
          {copied ? '✅ Copied!' : '📋 Copy'}
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-4 py-2 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition text-gray-700"
        >
          ⬇️ Download (.html)
        </button>
      </div>
    </div>
  );
}
