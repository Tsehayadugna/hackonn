import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useHackathon } from '../context/HackathonContext';
import {
  Sparkles,
  Trophy,
  CheckCircle2,
  Search,
  Flame,
  Clock,
  RefreshCw,
  Code2,
  Plus,
  Lightbulb,
  FileWarning,
  User
} from 'lucide-react';
import ChallengeCard from '../components/arena/ChallengeCard';
import CodeEditor from '../components/arena/CodeEditor';
import TestRunner from '../components/arena/TestRunner';
import HackathonCard from '../components/hackathon/HackathonCard';
import Button from '../components/common/Button';
import { getDifficultyColor } from '../utils/helpers';
import { HACKATHON_TYPES } from '../utils/hackathonTypes';

const TYPE_ICONS = {
  bring_your_own: Lightbulb,
  organizer_problem: FileWarning,
  solo: User
};

export default function SoloArena() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    hackathons,
    challenges,
    user,
    solveChallenge,
    loading,
    backendConnected,
    refreshPlatformData
  } = useHackathon();

  const modeParam = searchParams.get('mode');
  const challengeParam = searchParams.get('challenge');

  const [challengeMode, setChallengeMode] = useState(() =>
    HACKATHON_TYPES.some((t) => t.id === modeParam) ? modeParam : 'solo'
  );

  useEffect(() => {
    if (modeParam && HACKATHON_TYPES.some((t) => t.id === modeParam)) {
      setChallengeMode(modeParam);
    } else if (challengeParam) {
      setChallengeMode('solo');
    }
  }, [modeParam, challengeParam]);

  const handleModeChange = (modeId) => {
    setChallengeMode(modeId);
    if (modeId === 'solo' && selectedChallenge) {
      setSearchParams({ mode: modeId, challenge: selectedChallenge.id });
    } else {
      setSearchParams({ mode: modeId });
    }
  };

  // Grouped real hackathons by type A, B, C
  const bringYourOwnHackathons = hackathons.filter(
    (h) => (h.hackathonType || 'bring_your_own') === 'bring_your_own'
  );
  const organizerProblemHackathons = hackathons.filter(
    (h) => h.hackathonType === 'organizer_problem'
  );
  const soloHackathons = hackathons.filter((h) => h.hackathonType === 'solo');

  const initialChallenge =
    challenges.length > 0
      ? challenges.find((c) => c.id === challengeParam || c.slug === challengeParam) ||
        challenges[0]
      : null;

  const [selectedChallenge, setSelectedChallenge] = useState(initialChallenge);
  const [language, setLanguage] = useState('typescript');
  const [code, setCode] = useState(() => initialChallenge?.starterCodes?.[language] || '');
  const [repoUrl, setRepoUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Checklist verification state
  const [runStatus, setRunStatus] = useState(null); // null | 'running' | 'success' | 'needs_work'
  const [runResult, setRunResult] = useState(null);

  useEffect(() => {
    if (selectedChallenge) {
      setCode(selectedChallenge.starterCodes?.[language] || '');
      setRunStatus(null);
      setRunResult(null);
    }
  }, [selectedChallenge?.id, language]);

  useEffect(() => {
    if (challenges.length > 0) {
      const target = challengeParam
        ? challenges.find((c) => c.id === challengeParam || c.slug === challengeParam)
        : null;
      if (target) {
        setSelectedChallenge(target);
      } else if (!selectedChallenge || !challenges.some((c) => c.id === selectedChallenge.id)) {
        setSelectedChallenge(challenges[0]);
      }
    }
  }, [challenges, challengeParam]);

  const handleSelectChallenge = (id) => {
    const ch = challenges.find((c) => c.id === id);
    if (ch) {
      setSelectedChallenge(ch);
      setSearchParams({ mode: 'solo', challenge: id });
    }
  };

  const evaluateBuildReadiness = () => {
    const totalChecks = selectedChallenge?.testCases?.length || 3;
    const starter = (selectedChallenge?.starterCodes?.[language] || '').trim();
    const current = (code || '').trim();
    const hasRepo = /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(repoUrl.trim());
    const hasNotes = notes.trim().length >= 10;
    const modifiedStarter = current.length >= 80 && current !== starter;
    const substantialCode = current.length >= 160;

    if (!hasRepo && !modifiedStarter && !hasNotes) {
      return {
        ok: false,
        passed: substantialCode ? 1 : 0,
        total: totalChecks,
        details:
          'Customize the AI starter code (beyond template) or add a valid GitHub repo URL before submitting.'
      };
    }

    if (repoUrl.trim() && !hasRepo) {
      return {
        ok: false,
        passed: 1,
        total: totalChecks,
        details: 'Enter a valid http:// or https:// GitHub repository URL.'
      };
    }

    return {
      ok: true,
      passed: totalChecks,
      total: totalChecks,
      details: hasRepo
        ? 'Repository link and project deliverables verified — ready to submit!'
        : 'AI project implementation verified — ready to submit!'
    };
  };

  const handleRunTests = () => {
    if (!selectedChallenge) return;
    setRunStatus('running');
    setRunResult(null);

    const start = performance.now();
    const check = evaluateBuildReadiness();
    const elapsed = `${Math.max(1, Math.round(performance.now() - start))}ms`;

    setRunStatus(check.ok ? 'success' : 'needs_work');
    setRunResult({
      passed: check.passed,
      total: check.total,
      latency: elapsed,
      details: check.details
    });
  };

  const handleSubmitSolution = async () => {
    if (!selectedChallenge) return;

    const check = evaluateBuildReadiness();
    if (!check.ok) {
      setRunStatus('needs_work');
      setRunResult({
        passed: check.passed,
        total: check.total,
        details: check.details
      });
      return;
    }

    setRunStatus('running');
    const res = await solveChallenge(selectedChallenge.id, {
      code,
      language,
      repoUrl: repoUrl.trim(),
      demoUrl: demoUrl.trim(),
      notes: notes.trim()
    });

    if (res?.success) {
      setRunStatus('success');
      setRunResult({
        passed: res.passed || selectedChallenge.testCases?.length || 3,
        total: res.total || selectedChallenge.testCases?.length || 3,
        latency: res.latency || 'Saved',
        details: 'AI project submitted and saved to your profile!'
      });
    } else {
      setRunStatus('needs_work');
      setRunResult({
        passed: 0,
        total: selectedChallenge.testCases?.length || 3,
        details: res?.requiresAuth
          ? 'Please sign in to record your AI project submission.'
          : res?.error || 'Could not save submission. Ensure backend server is running.'
      });
    }
  };

  const handleResetCode = () => {
    if (!selectedChallenge) return;
    setCode(selectedChallenge.starterCodes?.[language] || '');
    setRunStatus(null);
    setRunResult(null);
  };

  const filteredChallenges = challenges.filter((c) => {
    if (difficultyFilter !== 'all' && c.difficulty?.toLowerCase() !== difficultyFilter.toLowerCase()) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.title?.toLowerCase().includes(q) ||
        c.category?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const isSolved = selectedChallenge ? user.solvedChallengeIds.includes(selectedChallenge.id) : false;

  const countForType = (typeId) => {
    if (typeId === 'bring_your_own') return bringYourOwnHackathons.length;
    if (typeId === 'organizer_problem') return organizerProblemHackathons.length;
    return challenges.length + soloHackathons.length;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner & Stats Ticker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border-subtle pb-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-500 mb-1">
            <Sparkles className="w-4 h-4 text-brand-500" />
            <span>CHALLENGES & HACKATHON FORMATS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">
            HackOn Challenges
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
            Choose how you want to compete: bring your own solution, solve an organizer-given problem, or tackle solo problems.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-surface-secondary border border-border-subtle text-xs flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-500" />
            <span className="text-ink-secondary">Streak:</span>
            <span className="font-bold text-ink-primary">{user.streakDays || 0} Days</span>
          </div>

          <div className="px-3 py-1.5 rounded-lg bg-brand-50 border border-brand-200 text-xs flex items-center gap-2">
            <Trophy className="w-4 h-4 text-brand-500" />
            <span className="text-ink-secondary">Solo Built:</span>
            <span className="font-bold text-brand-500">
              {user.solvedChallengeIds.length}/{challenges.length}
            </span>
          </div>
        </div>
      </div>

      {/* 3-Type Challenge Switcher (A, B, C) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {HACKATHON_TYPES.map((typeOption) => {
          const Icon = TYPE_ICONS[typeOption.id] || Sparkles;
          const isActive = challengeMode === typeOption.id;
          const itemCount = countForType(typeOption.id);
          return (
            <button
              key={typeOption.id}
              type="button"
              onClick={() => handleModeChange(typeOption.id)}
              className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between space-y-2.5 ${
                isActive
                  ? 'bg-brand-50/70 border-brand-500 shadow-warm-sm'
                  : 'bg-white border-border-subtle hover:border-gray-300 hover:bg-surface-secondary shadow-card'
              }`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isActive ? 'bg-brand-500 text-white' : 'bg-brand-50 text-brand-500'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-brand-500 block">
                      Type {typeOption.code}
                    </span>
                    <h3 className="text-sm font-bold text-ink-primary">
                      {typeOption.label}
                    </h3>
                  </div>
                </div>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white border border-border-subtle text-ink-secondary shrink-0">
                  {itemCount}
                </span>
              </div>

              <p className="text-xs text-ink-secondary leading-relaxed">
                {typeOption.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* ===================== TYPE A: BRING YOUR OWN SOLUTION ===================== */}
      {challengeMode === 'bring_your_own' && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-surface-warm border border-surface-warm-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-ink-primary">
                A. Bring Your Own Solution Hackathons
              </h2>
              <p className="text-xs text-ink-secondary max-w-2xl">
                Open innovation hackathons where builders choose their own idea, assemble a team or work independently, and bring their own solution to life.
              </p>
            </div>
            <Link to="/create-hackathon?type=bring_your_own" className="shrink-0">
              <Button size="sm" variant="primary" icon={Plus}>
                Host Open-Solution Hackathon
              </Button>
            </Link>
          </div>

          {bringYourOwnHackathons.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {bringYourOwnHackathons.map((h) => (
                <HackathonCard key={h.id} hackathon={h} viewMode="grid" />
              ))}
            </div>
          ) : (
            <div className="py-14 px-6 rounded-2xl bg-white border border-border-subtle text-center space-y-4 max-w-2xl mx-auto shadow-card">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center mx-auto">
                <Lightbulb className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-ink-primary">
                No "Bring Your Own Solution" Hackathons Active Yet
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Start an open-ended hackathon right now where your friends or community bring any idea and build together.
              </p>
              <Link to="/create-hackathon?type=bring_your_own" className="inline-block pt-1">
                <Button variant="primary" icon={Plus}>
                  Create Open-Solution Hackathon
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ===================== TYPE B: ORGANIZER GIVES YOU A PROBLEM ===================== */}
      {challengeMode === 'organizer_problem' && (
        <div className="space-y-6">
          <div className="p-5 rounded-xl bg-surface-warm border border-surface-warm-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-ink-primary">
                B. Organizer-Given Problem Hackathons
              </h2>
              <p className="text-xs text-ink-secondary max-w-2xl">
                Structured competitions where the organizer defines a concrete problem statement and requirements that every participant builds a solution to solve.
              </p>
            </div>
            <Link to="/create-hackathon?type=organizer_problem" className="shrink-0">
              <Button size="sm" variant="primary" icon={Plus}>
                Host Organizer-Problem Hackathon
              </Button>
            </Link>
          </div>

          {organizerProblemHackathons.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {organizerProblemHackathons.map((h) => (
                <HackathonCard key={h.id} hackathon={h} viewMode="grid" />
              ))}
            </div>
          ) : (
            <div className="py-14 px-6 rounded-2xl bg-white border border-border-subtle text-center space-y-4 max-w-2xl mx-auto shadow-card">
              <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
                <FileWarning className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-ink-primary">
                No Organizer-Problem Hackathons Active Yet
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                Define a real-world problem statement, set the guidelines, and challenge participants or teams to solve it together.
              </p>
              <Link to="/create-hackathon?type=organizer_problem" className="inline-block pt-1">
                <Button variant="primary" icon={Plus}>
                  Assign a Problem & Create Hackathon
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* ===================== TYPE C: PROBLEMS TO SOLVE SOLO ===================== */}
      {challengeMode === 'solo' && (
        <div className="space-y-8">
          {/* Optional section if community organizers hosted Solo Problem Hackathons */}
          {soloHackathons.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-ink-primary">
                    Community Solo-Problem Hackathons
                  </h2>
                  <p className="text-xs text-ink-secondary">
                    Individual problem-solving hackathons created by organizers (1 builder per submission).
                  </p>
                </div>
                <Link to="/create-hackathon?type=solo">
                  <Button size="sm" variant="outline" icon={Plus}>
                    Host Solo Hackathon
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {soloHackathons.map((h) => (
                  <HackathonCard key={h.id} hackathon={h} viewMode="grid" />
                ))}
              </div>
            </div>
          )}

          {/* Solo AI Project Challenges Header */}
          <div className="p-4 rounded-xl bg-surface-secondary border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-ink-primary">
                C. Problems to Solve Solo — AI Developer Projects
              </h2>
              <p className="text-xs text-ink-secondary">
                Build practical AI developer tools independently — review the project brief, customize the starter scaffold, and submit your build.
              </p>
            </div>
            {soloHackathons.length === 0 && (
              <Link to="/create-hackathon?type=solo" className="shrink-0">
                <Button size="sm" variant="outline" icon={Plus}>
                  Host a Solo Hackathon
                </Button>
              </Link>
            )}
          </div>

          {loading && challenges.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-sm text-ink-secondary">Loading Solo AI Project Challenges...</p>
            </div>
          ) : challenges.length === 0 ? (
            <div className="py-16 px-6 rounded-2xl bg-white border border-border-subtle text-center space-y-4 max-w-2xl mx-auto shadow-card">
              <div className="w-14 h-14 rounded-2xl bg-brand-50 flex items-center justify-center mx-auto text-brand-500">
                <Code2 className="w-7 h-7" />
              </div>
              <h2 className="text-xl font-bold text-ink-primary">
                {backendConnected ? 'No AI Challenges Found Yet' : 'Connect Backend to Load Solo AI Challenges'}
              </h2>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {backendConnected
                  ? 'No solo challenges are currently stored in the database.'
                  : 'Solo AI Project Challenges load from the HackOn API. Ensure the backend server is running and retry, or host a Solo Hackathon.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button variant="primary" icon={RefreshCw} onClick={refreshPlatformData}>
                  Retry Connection
                </Button>
                <Link to="/create-hackathon?type=solo">
                  <Button variant="outline">
                    Host a Solo Hackathon
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 4 Cols: AI Project Selector */}
              <div className="lg:col-span-4 space-y-4">
                <div className="p-3 bg-white border border-border-subtle rounded-xl space-y-3 shadow-card">
                  <div className="relative">
                    <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search AI projects (RAG, Agents, SQL...)"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-surface-secondary border border-border-subtle rounded-lg pl-9 pr-3 py-1.5 text-xs text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand-500"
                    />
                  </div>

                  <div className="flex items-center gap-1 overflow-x-auto text-xs">
                    {['all', 'Easy', 'Medium', 'Hard'].map((diff) => (
                      <button
                        key={diff}
                        onClick={() => setDifficultyFilter(diff)}
                        className={`
                          px-2.5 py-1 rounded text-[11px] font-medium transition-colors capitalize
                          ${difficultyFilter.toLowerCase() === diff.toLowerCase()
                            ? 'bg-brand-50 text-brand-500 border border-brand-200 font-semibold'
                            : 'text-ink-muted hover:text-ink-primary'
                          }
                        `}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[75vh] overflow-y-auto pr-1">
                  {filteredChallenges.map((ch) => (
                    <ChallengeCard
                      key={ch.id}
                      challenge={ch}
                      isSelected={selectedChallenge?.id === ch.id}
                      onSelect={handleSelectChallenge}
                    />
                  ))}
                </div>
              </div>

              {/* Right 8 Cols: Project Brief + AI Starter Scaffold + Submission */}
              {selectedChallenge && (
                <div className="lg:col-span-8 space-y-6">
                  <div className="p-6 rounded-xl bg-white border border-border-subtle space-y-4 shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${getDifficultyColor(selectedChallenge.difficulty)}`}>
                            {selectedChallenge.difficulty}
                          </span>
                          <span className="text-xs px-2.5 py-0.5 rounded bg-brand-50 text-brand-500 border border-brand-200 font-medium">
                            {selectedChallenge.category}
                          </span>
                          <span className="text-xs text-ink-muted font-mono">
                            +{selectedChallenge.xpReward} XP
                          </span>
                          {isSolved && (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Built & Submitted
                            </span>
                          )}
                        </div>
                        <h2 className="text-xl font-bold text-ink-primary">
                          {selectedChallenge.title}
                        </h2>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-ink-muted">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-brand-500" />
                          {selectedChallenge.timeLimitMinutes} min suggested build
                        </span>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                      {selectedChallenge.description}
                    </p>

                    {selectedChallenge.constraints && selectedChallenge.constraints.length > 0 && (
                      <div className="space-y-1.5 pt-2">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                          Project Deliverables & Architecture Requirements:
                        </h4>
                        <ul className="list-disc pl-5 text-xs text-ink-secondary space-y-1.5">
                          {selectedChallenge.constraints.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {selectedChallenge.examples && selectedChallenge.examples.length > 0 && (
                      <div className="p-3.5 bg-surface-secondary border border-border-subtle rounded-lg font-mono text-xs space-y-2">
                        <span className="text-ink-muted block font-sans font-semibold">Sample AI Workflow (Input → Expected Output):</span>
                        <pre className="text-ink-primary whitespace-pre-wrap">
                          {selectedChallenge.examples[0]?.input}
                        </pre>
                        <div className="text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded font-mono whitespace-pre-wrap">
                          Expected Output: {selectedChallenge.examples[0]?.output}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Starter AI Project Scaffold Editor */}
                  <div className="h-[420px]">
                    <CodeEditor
                      code={code}
                      onChange={setCode}
                      language={language}
                      onLanguageChange={setLanguage}
                      onReset={handleResetCode}
                    />
                  </div>

                  {/* Project Submission & Checklist Verification */}
                  <TestRunner
                    challenge={selectedChallenge}
                    repoUrl={repoUrl}
                    onRepoUrlChange={setRepoUrl}
                    demoUrl={demoUrl}
                    onDemoUrlChange={setDemoUrl}
                    notes={notes}
                    onNotesChange={setNotes}
                    onRunTests={handleRunTests}
                    onSubmit={handleSubmitSolution}
                    runStatus={runStatus}
                    runResult={runResult}
                    isSolved={isSolved}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
