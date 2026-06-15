'use client';

import { useState } from 'react';

const LABELS = ['Main Post', 'Sub 1 (Prep / Getting Started)', 'Sub 2 (Income / Reality)', 'Sub 3 (Pros & Cons)', 'Sub 4 (Outlook / Who It\'s For)'];
const KEYS = ['main', 'sub1', 'sub2', 'sub3', 'sub4'];

interface Item { title: string; url: string; }

function parsePaste(text: string): Partial<Item>[] {
  const result: Partial<Item>[] = Array(5).fill(null).map(() => ({ title: '', url: '' }));
  const keyMap: Record<string, number> = {
    'main': 0, 'Main': 0,
    'sub1': 1, 'Sub1': 1, 'Sub 1': 1,
    'sub2': 2, 'Sub2': 2, 'Sub 2': 2,
    'sub3': 3, 'Sub3': 3, 'Sub 3': 3,
    'sub4': 4, 'Sub4': 4, 'Sub 4': 4,
  };

  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  let currentIdx = -1;

  for (const line of lines) {
    const matchedKey = Object.keys(keyMap).find(k => line === k || line.toLowerCase() === k.toLowerCase());
    if (matchedKey !== undefined) {
      currentIdx = keyMap[matchedKey];
      continue;
    }

    if (currentIdx >= 0) {
      if (line.startsWith('http')) {
        result[currentIdx].url = (result[currentIdx].url || '') + line;
      } else if (!result[currentIdx].title) {
        result[currentIdx].title = line;
      }
    }
  }

  return result;
}

export default function LinkButtonGenerator() {
  const [pasteText, setPasteText] = useState('');
  const [items, setItems] = useState<Item[]>(Array(5).fill(null).map(() => ({ title: '', url: '' })));
  const [parsed, setParsed] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [codes, setCodes] = useState<string[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  const handleParse = () => {
    const result = parsePaste(pasteText);
    const merged = items.map((item, i) => ({
      title: result[i]?.title || item.title,
      url: result[i]?.url || item.url,
    }));
    setItems(merged);
    setParsed(true);
    setGenerated(false);
  };

  const update = (i: number, field: 'title' | 'url', value: string) => {
    setItems(prev => prev.map((item, idx) => idx === i ? { ...item, [field]: value } : item));
    setGenerated(false);
  };

  const generate = () => {
    for (let i = 0; i < 5; i++) {
      if (!items[i].title.trim() || !items[i].url.trim()) {
        alert(`Please enter both a title and URL for ${LABELS[i]}.`);
        return;
      }
    }
    const result = items.map((_, idx) => {
      const others = items.map((o, j) => ({ ...o, label: LABELS[j] })).filter((_, j) => j !== idx);
      let html = `<div style="margin:40px 0;font-family:'Inter',sans-serif;">\n`;
      html += `  <div style="font-size:13px;font-weight:700;color:#6c5ce7;margin-bottom:12px;padding-bottom:8px;border-bottom:2px solid #6c5ce7;">📌 Related Posts</div>\n`;
      html += `  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">\n`;
      others.forEach(o => {
        html += `    <a href="${o.url}" style="border:1px solid #e0e0f0;border-radius:10px;padding:12px 14px;background:#fff;text-decoration:none;display:block;" onmouseover="this.style.borderColor='#a29bfe';this.style.background='#f8f7ff'" onmouseout="this.style.borderColor='#e0e0f0';this.style.background='#fff'">\n`;
        html += `      <div style="font-size:11px;color:#6c5ce7;margin-bottom:4px;">${o.label}</div>\n`;
        html += `      <div style="font-size:13px;font-weight:700;color:#1e272e;line-height:1.4;">${o.title}</div>\n`;
        html += `    </a>\n`;
      });
      html += `  </div>\n</div>`;
      return html;
    });
    setCodes(result);
    setGenerated(true);
    setActiveIdx(0);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(codes[activeIdx]).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-8 border-t border-gray-100 pt-8">
      <h2 className="text-base font-bold text-gray-800 mb-1">🔗 Related Post Button Generator</h2>
      <p className="text-xs text-gray-400 mb-4">After publishing your posts, paste the URLs below in the format shown to auto-sort them.</p>

      {/* Paste area */}
      <div className="mb-3">
        <p className="text-xs text-gray-500 mb-1 font-medium">▼ Paste in this format:</p>
        <pre className="text-xs bg-gray-50 border border-dashed border-gray-200 rounded-lg p-3 text-gray-400 mb-2 leading-relaxed">
{`main
https://blog.com/main-url

sub1
https://blog.com/sub1-url

sub2
https://blog.com/sub2-url

sub3
https://blog.com/sub3-url

sub4
https://blog.com/sub4-url`}
        </pre>
        <textarea
          value={pasteText}
          onChange={e => { setPasteText(e.target.value); setParsed(false); }}
          placeholder="Paste your URLs here in the format above..."
          className="w-full h-40 px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-300 resize-none font-mono"
        />
        <button
          onClick={handleParse}
          disabled={!pasteText.trim()}
          className="mt-2 px-5 py-2 text-sm rounded-xl bg-gray-800 text-white hover:bg-gray-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          📥 Auto-sort URLs
        </button>
      </div>

      {/* Parsed result edit table */}
      {parsed && (
        <div className="mb-5 bg-violet-50 border border-violet-100 rounded-xl p-4">
          <p className="text-xs font-semibold text-violet-600 mb-3">✅ Sorted — fill in any missing titles</p>
          <div className="flex flex-col gap-2">
            {LABELS.map((label, i) => (
              <div key={i} className="flex gap-2 items-center">
                <span className="text-xs text-gray-500 w-36 shrink-0">{label}</span>
                <input
                  type="text"
                  placeholder="Post title"
                  value={items[i].title}
                  onChange={e => update(i, 'title', e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300 bg-white"
                />
                <input
                  type="text"
                  placeholder="https://..."
                  value={items[i].url}
                  onChange={e => update(i, 'url', e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-300 bg-white font-mono"
                />
              </div>
            ))}
          </div>
          <button
            onClick={generate}
            className="mt-4 w-full py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition active:scale-95"
          >
            🔗 Generate Related Post Buttons HTML
          </button>
        </div>
      )}

      {/* Output */}
      {generated && (
        <div>
          <div className="flex gap-1 mb-3 overflow-x-auto pb-1">
            {['Main', 'Sub 1', 'Sub 2', 'Sub 3', 'Sub 4'].map((t, i) => (
              <button
                key={i}
                onClick={() => { setActiveIdx(i); setCopied(false); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-medium border whitespace-nowrap transition ${
                  activeIdx === i
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                Paste into {t}
              </button>
            ))}
          </div>

          {/* Preview */}
          <div className="bg-gray-50 rounded-xl p-4 mb-3">
            <p className="text-xs text-gray-400 mb-3">Preview</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {items.filter((_, j) => j !== activeIdx).map((o, k) => (
                <div key={k} style={{ border: '1px solid #e0e0f0', borderRadius: '10px', padding: '10px 14px', background: '#fff' }}>
                  <div style={{ fontSize: '11px', color: '#6c5ce7', marginBottom: '3px' }}>{LABELS[items.indexOf(o)]}</div>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#1e272e', lineHeight: 1.4 }}>{o.title || 'No title'}</div>
                </div>
              ))}
            </div>
          </div>

          <textarea
            readOnly
            value={codes[activeIdx]}
            className="w-full h-36 p-3 font-mono text-xs bg-white border border-gray-200 rounded-xl resize-none focus:outline-none text-gray-700"
          />
          <button
            onClick={handleCopy}
            className="mt-2 px-4 py-2 text-sm border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition text-gray-700"
          >
            {copied ? '✅ Copied!' : '📋 Copy'}
          </button>
        </div>
      )}
    </div>
  );
}
