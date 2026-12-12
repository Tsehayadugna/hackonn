import React from 'react';
import { Copy, Check, RotateCcw, Sparkles } from 'lucide-react';

export default function CodeEditor({
  code,
  onChange,
  language,
  onLanguageChange,
  onReset
}) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lineNumbers = code.split('\n').map((_, i) => i + 1);

  return (
    <div className="flex flex-col h-full bg-[#1E1E1E] border border-border-subtle rounded-xl overflow-hidden shadow-card">
      {/* Editor Top Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#252526] border-b border-[#333333]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]" />
          </div>

          <div className="h-4 w-px bg-[#3E3E42]" />

          {/* Stack / Spec Selector */}
          <div className="flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-brand-300" />
            <select
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="bg-[#2D2D30] border border-[#3E3E42] text-xs text-gray-200 rounded px-2 py-1 focus:outline-none focus:border-brand-500"
            >
              <option value="typescript">TypeScript (AI Project)</option>
              <option value="python">Python (AI Project)</option>
              <option value="prompt">System Prompt & Spec</option>
            </select>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="p-1.5 rounded hover:bg-[#333333] text-gray-400 hover:text-gray-200 transition-colors"
            title="Copy Starter Scaffold"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={onReset}
            className="p-1.5 rounded hover:bg-[#333333] text-gray-400 hover:text-gray-200 transition-colors"
            title="Reset to starter scaffold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Code Textarea Area with Line Numbers */}
      <div className="relative flex-1 flex font-mono text-xs sm:text-sm bg-[#1E1E1E] overflow-hidden">
        <div className="select-none py-4 px-3 text-right bg-[#1E1E1E] text-gray-600 border-r border-[#2D2D30] w-12 shrink-0 overflow-hidden">
          {lineNumbers.map((num) => (
            <div key={num} className="leading-6">
              {num}
            </div>
          ))}
        </div>

        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          spellCheck="false"
          className="flex-1 py-4 px-4 bg-transparent text-gray-100 font-mono text-xs sm:text-sm leading-6 resize-none focus:outline-none overflow-y-auto selection:bg-brand-500/30 selection:text-white"
        />
      </div>
    </div>
  );
}
