'use client';

import { useState } from 'react';
import SearchBar from '@/components/SearchBar';
import ArticlePanel from '@/components/ArticlePanel';
import { ArticleType, ARTICLE_LABELS } from '@/data/prompts';
import LinkButtonGenerator from '@/components/LinkButtonGenerator';

const ARTICLE_TYPES: ArticleType[] = ['main', 'sub1', 'sub2', 'sub3', 'sub4'];

type Status = 'idle' | 'loading' | 'done' | 'error';

interface ArticleState {
  html: string;
  status: Status;
  error?: string;
}

const initState = (): Record<ArticleType, ArticleState> => ({
  main: { html: '', status: 'idle' },
  sub1: { html: '', status: 'idle' },
  sub2: { html: '', status: 'idle' },
  sub3: { html: '', status: 'idle' },
  sub4: { html: '', status: 'idle' },
});

export default function Home() {
  const [topic, setTopic] = useState('');
  const [articles, setArticles] = useState<Record<ArticleType, ArticleState>>(initState());
  const [activeTab, setActiveTab] = useState<ArticleType>('main');
  const [globalLoading, setGlobalLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [regenLoading, setRegenLoading] = useState<ArticleType | null>(null);

  // API Key modal state
  const [apiKey, setApiKey] = useState('');
  const [savedKey, setSavedKey] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [keyInput, setKeyInput] = useState('');

  const handleSaveKey = () => {
    setSavedKey(keyInput.trim());
    setApiKey(keyInput.trim());
    setShowModal(false);
  };

  async function fetchArticle(topic: string, type: ArticleType) {
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, type, apiKey: savedKey }),
    });
    const data = await res.json();
    if (!res.ok || data.error) throw new Error(data.error || 'An error occurred');
    return data.html as string;
  }

  const generateAll = async () => {
    if (!topic.trim() || globalLoading) return;
    setGlobalLoading(true);
    setProgress(0);
    setArticles(initState());
    setActiveTab('main');

    for (let i = 0; i < ARTICLE_TYPES.length; i++) {
      const type = ARTICLE_TYPES[i];
      setActiveTab(type);
      setArticles((prev) => ({ ...prev, [type]: { html: '', status: 'loading' } }));
      try {
        const html = await fetchArticle(topic, type);
        setArticles((prev) => ({ ...prev, [type]: { html, status: 'done' } }));
      } catch (e) {
        setArticles((prev) => ({
          ...prev,
          [type]: { html: '', status: 'error', error: e instanceof Error ? e.message : 'Error' },
        }));
      }
      setProgress(i + 1);
    }
    setGlobalLoading(false);
  };

  const regenerate = async (type: ArticleType) => {
    if (!topic.trim() || globalLoading || regenLoading) return;
    setRegenLoading(type);
    setArticles((prev) => ({ ...prev, [type]: { html: '', status: 'loading' } }));
    try {
      const html = await fetchArticle(topic, type);
      setArticles((prev) => ({ ...prev, [type]: { html, status: 'done' } }));
    } catch (e) {
      setArticles((prev) => ({
        ...prev,
        [type]: { html: '', status: 'error', error: e instanceof Error ? e.message : 'Error' },
      }));
    }
    setRegenLoading(null);
  };

  const statusBadge = (s: Status) => {
    if (s === 'idle') return null;
    if (s === 'loading') return <span className="ml-1.5 text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-600 animate-pulse">Generating</span>;
    if (s === 'done') return <span className="ml-1.5 text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700">Done</span>;
    if (s === 'error') return <span className="ml-1.5 text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-600">Error</span>;
  };

  const activeArticle = articles[activeTab];
  const doneCount = ARTICLE_TYPES.filter((t) => articles[t].status === 'done').length;
  const isAnyLoading = globalLoading || regenLoading !== null;

  return (
    <main className="max-w-4xl mx-auto px-4 py-10">

      {/* API Key Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-base font-bold text-gray-800 mb-1">🔑 Anthropic API Key</h2>
            <p className="text-xs text-gray-400 mb-4">
              Your key is only stored in memory and never sent anywhere except Anthropic.{' '}
              <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" className="text-violet-500 underline">Get a key →</a>
            </p>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveKey()}
              placeholder="sk-ant-..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-violet-400 mb-4"
              autoFocus
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 text-sm rounded-xl border border-gray-200 text-gray-500 hover:bg-gray-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveKey}
                disabled={!keyInput.trim()}
                className="px-5 py-2 text-sm rounded-xl bg-violet-600 text-white font-semibold hover:bg-violet-700 transition disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">✍️ SEO Blog Post Generator</h1>
          <p className="text-gray-500 text-sm">Enter one topic to auto-generate 1 main post + 4 sub posts</p>
        </div>
        {/* API Key Button */}
        <button
          onClick={() => { setKeyInput(savedKey); setShowModal(true); }}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border transition whitespace-nowrap mt-1 ${
            savedKey
              ? 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100'
              : 'border-orange-300 bg-orange-50 text-orange-600 hover:bg-orange-100'
          }`}
        >
          {savedKey ? '🔑 API Key ✓' : '🔑 Set API Key'}
        </button>
      </div>

      {/* Search bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
        <SearchBar topic={topic} onChange={setTopic} onGenerate={generateAll} loading={isAnyLoading} />
        {globalLoading && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Generating all posts... ({progress}/5)</span>
              <span>{Math.round((progress / 5) * 100)}%</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 rounded-full transition-all duration-500"
                style={{ width: `${(progress / 5) * 100}%` }}
              />
            </div>
          </div>
        )}
        {!isAnyLoading && doneCount > 0 && (
          <p className="mt-3 text-sm text-green-600 font-medium">
            {doneCount === 5 ? '✅ All 5 posts generated!' : `✅ ${doneCount}/5 posts done`}
          </p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 overflow-x-auto pb-1">
        {ARTICLE_TYPES.map((type) => (
          <button
            key={type}
            onClick={() => setActiveTab(type)}
            className={`flex items-center px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition border ${
              activeTab === type
                ? 'bg-violet-600 text-white border-violet-600'
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {ARTICLE_LABELS[type]}
            {statusBadge(articles[type].status)}
          </button>
        ))}
      </div>

      {/* Content panel */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-semibold text-gray-700">
            {ARTICLE_LABELS[activeTab]}
          </span>
          <button
            onClick={() => regenerate(activeTab)}
            disabled={isAnyLoading || !topic.trim()}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl border border-violet-300 text-violet-600 bg-violet-50 hover:bg-violet-100 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {regenLoading === activeTab ? <>⏳ Regenerating...</> : <>🔄 Regenerate this post</>}
          </button>
        </div>

        {activeArticle.status === 'idle' && (
          <div className="text-center py-16 text-gray-400">
            <div className="text-4xl mb-3">📄</div>
            <p className="text-sm">Enter a topic and click Generate.</p>
            {!savedKey && (
              <p className="text-xs text-orange-400 mt-2">
                ⚠️ Don&apos;t forget to{' '}
                <button onClick={() => { setKeyInput(''); setShowModal(true); }} className="underline">set your API key</button>
                {' '}first.
              </p>
            )}
          </div>
        )}
        {activeArticle.status === 'loading' && (
          <div className="text-center py-16 text-violet-500">
            <div className="text-4xl mb-3 animate-bounce">⏳</div>
            <p className="text-sm font-medium">Generating your post...</p>
            <p className="text-xs text-gray-400 mt-1">Writing 4,500+ characters — this may take 1–2 minutes</p>
          </div>
        )}
        {activeArticle.status === 'error' && (
          <div className="text-center py-16 text-red-400">
            <div className="text-4xl mb-3">❌</div>
            <p className="text-sm">{activeArticle.error}</p>
            <button
              onClick={() => regenerate(activeTab)}
              disabled={isAnyLoading || !topic.trim()}
              className="mt-4 px-4 py-2 text-sm rounded-xl bg-red-50 border border-red-200 text-red-500 hover:bg-red-100 transition disabled:opacity-40"
            >
              🔄 Try again
            </button>
          </div>
        )}
        {activeArticle.status === 'done' && (
          <ArticlePanel
            html={activeArticle.html}
            label={ARTICLE_LABELS[activeTab]}
            index={ARTICLE_TYPES.indexOf(activeTab)}
          />
        )}
      </div>

      {/* Related post button generator */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mt-6">
        <LinkButtonGenerator />
      </div>
    </main>
  );
}
