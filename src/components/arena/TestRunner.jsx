import React, { useState } from 'react';
import { Play, CheckCircle2, AlertTriangle, Terminal, Clock, Sparkles, GitBranch, Globe } from 'lucide-react';
import Button from '../common/Button';

export default function TestRunner({
  challenge,
  repoUrl,
  onRepoUrlChange,
  demoUrl,
  onDemoUrlChange,
  notes,
  onNotesChange,
  onRunTests,
  onSubmit,
  runStatus,
  runResult,
  isSolved
}) {
  const [activeTestTab, setActiveTestTab] = useState(0);

  return (
    <div className="bg-white border border-border-subtle rounded-xl overflow-hidden flex flex-col shadow-card">
      {/* Top Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-surface-secondary border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-brand-500" />
          <span className="text-xs font-semibold text-ink-primary">AI Project Verification & Submission</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            icon={Play}
            onClick={onRunTests}
            loading={runStatus === 'running'}
            disabled={runStatus === 'running'}
          >
            Verify Checklist
          </Button>

          <Button
            size="sm"
            variant="primary"
            icon={Sparkles}
            onClick={onSubmit}
            disabled={runStatus === 'running'}
          >
            {isSolved ? 'Update AI Project' : 'Submit AI Project'}
          </Button>
        </div>
      </div>

      {/* Project Links & Notes */}
      <div className="p-4 border-b border-border-subtle bg-surface-warm/50 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-[11px] font-semibold text-ink-secondary flex items-center gap-1 mb-1">
              <GitBranch className="w-3 h-3 text-brand-500" />
              GitHub Repository URL (Optional if submitting code above)
            </label>
            <input
              type="url"
              value={repoUrl}
              onChange={(e) => onRepoUrlChange(e.target.value)}
              placeholder="https://github.com/username/my-ai-project"
              className="w-full bg-white border border-border-subtle rounded-lg px-3 py-1.5 text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-ink-secondary flex items-center gap-1 mb-1">
              <Globe className="w-3 h-3 text-brand-500" />
              Live Demo URL (Optional)
            </label>
            <input
              type="url"
              value={demoUrl}
              onChange={(e) => onDemoUrlChange(e.target.value)}
              placeholder="https://my-ai-tool.vercel.app"
              className="w-full bg-white border border-border-subtle rounded-lg px-3 py-1.5 text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div>
          <label className="text-[11px] font-semibold text-ink-secondary block mb-1">
            AI Stack & Architecture Notes (Optional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="e.g. Built with Gemini / OpenAI tool calling, pgvector retrieval, and streaming SSE"
            className="w-full bg-white border border-border-subtle rounded-lg px-3 py-1.5 text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Deliverable Checklist Tabs */}
      <div className="flex items-center gap-1 px-4 pt-2.5 border-b border-border-subtle bg-surface-secondary/40 overflow-x-auto">
        {(challenge.testCases || []).map((tc, idx) => (
          <button
            key={tc.id || idx}
            type="button"
            onClick={() => setActiveTestTab(idx)}
            className={`
              flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-t-lg transition-colors border-t border-x shrink-0
              ${activeTestTab === idx
                ? 'bg-white border-border-subtle text-brand-500 font-semibold'
                : 'border-transparent text-ink-muted hover:text-ink-primary hover:bg-surface-secondary'
              }
            `}
          >
            <span>Milestone {idx + 1}</span>
            {runResult && (
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  runStatus === 'success' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
            )}
          </button>
        ))}
      </div>

      {/* Verification Output Body */}
      <div className="p-4 bg-[#1E1E1E] text-xs font-mono space-y-3 min-h-[140px] text-gray-200">
        {runStatus === 'running' && (
          <div className="flex items-center gap-3 py-6 justify-center text-gray-400">
            <svg className="animate-spin h-5 w-5 text-brand-400" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Checking project deliverables and submission readiness...</span>
          </div>
        )}

        {runStatus !== 'running' && runResult && (
          <div className="space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-gray-700">
              <div className="flex items-center gap-2">
                {runStatus === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                )}
                <span className={runStatus === 'success' ? 'text-emerald-400 font-semibold' : 'text-amber-300 font-semibold'}>
                  {runResult.details} ({runResult.passed}/{runResult.total} Checks Ready)
                </span>
              </div>
              {runResult.latency && (
                <div className="flex items-center gap-1 text-gray-400 text-[11px]">
                  <Clock className="w-3 h-3 text-brand-400" />
                  <span>{runResult.latency}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <div>
                <span className="text-gray-400 block mb-0.5">Checklist Requirement:</span>
                <pre className="p-2 bg-[#141414] border border-gray-800 rounded text-gray-200 whitespace-pre-wrap">
                  {challenge.testCases?.[activeTestTab]?.input}
                </pre>
              </div>

              <div>
                <span className="text-gray-400 block mb-0.5">Target Outcome:</span>
                <pre className="p-2 bg-[#141414] border border-gray-800 rounded text-emerald-400 whitespace-pre-wrap">
                  {challenge.testCases?.[activeTestTab]?.expected}
                </pre>
              </div>
            </div>
          </div>
        )}

        {runStatus === null && (
          <div className="space-y-2">
            <div className="text-gray-300">
              <span className="text-brand-300 font-semibold">Milestone {activeTestTab + 1}:</span>{' '}
              {challenge.testCases?.[activeTestTab]?.input || 'Implement your AI project deliverables.'}
            </div>
            <div className="text-gray-400 text-[11px]">
              Customize the AI starter scaffold or add your GitHub repo link, click <span className="text-white font-semibold">"Verify Checklist"</span>, then submit your build.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
