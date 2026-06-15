'use client';

interface SearchBarProps {
  topic: string;
  onChange: (v: string) => void;
  onGenerate: () => void;
  loading: boolean;
}

export default function SearchBar({ topic, onChange, onGenerate, loading }: SearchBarProps) {
  return (
    <div className="flex gap-3">
      <input
        type="text"
        value={topic}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && !loading && onGenerate()}
        placeholder="e.g. How to Earn $100k+ as a US Truck Driver"
        className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-base bg-white focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent"
        disabled={loading}
      />
      <button
        onClick={onGenerate}
        disabled={loading || !topic.trim()}
        className="px-6 py-3 rounded-xl bg-violet-600 text-white font-semibold text-sm hover:bg-violet-700 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
      >
        {loading ? 'Generating...' : '✨ Generate'}
      </button>
    </div>
  );
}
