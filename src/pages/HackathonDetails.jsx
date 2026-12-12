import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useHackathon } from '../context/HackathonContext';
import { api } from '../services/api';
import {
  Trophy,
  Calendar,
  Users,
  Bookmark,
  Share2,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Plus,
  FileText,
  ExternalLink,
  Code2
} from 'lucide-react';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Card from '../components/common/Card';
import Tabs from '../components/common/Tabs';
import CountdownTimer from '../components/hackathon/CountdownTimer';
import RegistrationModal from '../components/hackathon/RegistrationModal';
import TeamFinderModal from '../components/hackathon/TeamFinderModal';
import SubmissionModal from '../components/hackathon/SubmissionModal';
import { getInitials } from '../utils/helpers';
import { getHackathonTypeMeta } from '../utils/hackathonTypes';

export default function HackathonDetails() {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { hackathons, user, bookmarkedIds, toggleBookmark, joinSquad, leaveHackathon, addToast } = useHackathon();

  const contextHackathon = hackathons.find((h) => h.id === id || h.slug === id);
  const [fetchedHackathon, setFetchedHackathon] = useState(null);
  const [fetchingDetails, setFetchingDetails] = useState(false);

  const hackathon = fetchedHackathon && (fetchedHackathon.id === id || fetchedHackathon.slug === id)
    ? { ...contextHackathon, ...fetchedHackathon, submissions: fetchedHackathon.submissions || contextHackathon?.submissions || [] }
    : contextHackathon;

  useEffect(() => {
    let active = true;
    async function loadDetails() {
      setFetchingDetails(true);
      try {
        const res = await api.hackathons.getById(id);
        if (res?.success && res.hackathon && active) {
          setFetchedHackathon(res.hackathon);
        }
      } catch (err) {
        // Ignore if not found or offline
      } finally {
        if (active) setFetchingDetails(false);
      }
    }
    loadDetails();
    return () => { active = false; };
  }, [id]);

  const isRegistered = user.registeredHackathons.includes(hackathon?.id);
  const isBookmarked = bookmarkedIds.includes(hackathon?.id);
  const typeMeta = getHackathonTypeMeta(hackathon?.hackathonType);
  const isSoloCompetition = hackathon?.hackathonType === 'solo' || hackathon?.teamSizeMax === 1;

  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [submissionModalOpen, setSubmissionModalOpen] = useState(false);

  if (fetchingDetails && !hackathon) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-3">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm text-ink-secondary">Loading hackathon details...</p>
      </div>
    );
  }

  if (!hackathon) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-ink-primary">Hackathon Not Found</h2>
        <p className="text-sm text-ink-secondary">
          This hackathon does not exist or may have been removed.
        </p>
        <Link to="/hackathons">
          <Button variant="primary">Return to Explore</Button>
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview & Goals', icon: FileText },
    { id: 'timeline', label: 'Schedule', icon: Calendar },
    { id: 'tracks', label: `Tracks (${hackathon.tracks?.length || 1})`, icon: Trophy },
    { id: 'squads', label: `Teams (${hackathon.squads?.length || 0})`, icon: Users },
    { id: 'rules', label: 'Rules & Guidelines', icon: ShieldCheck }
  ];

  const renderPersonAvatar = (avatarUrl, name, sizeClass = 'w-8 h-8') => {
    if (avatarUrl) {
      return (
        <img
          src={avatarUrl}
          alt={name}
          className={`${sizeClass} rounded-full object-cover border border-border-subtle`}
        />
      );
    }
    return (
      <div className={`${sizeClass} rounded-full bg-brand-50 text-brand-500 border border-brand-200 flex items-center justify-center text-xs font-bold shrink-0`}>
        {getInitials(name || 'H')}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Top Breadcrumb & Status */}
      <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-ink-muted">
        <div className="flex items-center gap-2">
          <Link to="/hackathons" className="hover:text-brand-500 transition-colors">
            Hackathons
          </Link>
          <span>/</span>
          <span className="text-ink-primary font-medium truncate max-w-xs">{hackathon.title}</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant={hackathon.status === 'live' ? 'live' : hackathon.status === 'past' ? 'past' : 'upcoming'} size="sm">
            {hackathon.status === 'live' ? 'LIVE NOW' : hackathon.status?.toUpperCase() || 'UPCOMING'}
          </Badge>
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${typeMeta.badgeClass}`}>
            {typeMeta.code}. {typeMeta.label}
          </span>
          <span className="text-ink-muted">•</span>
          <span>{hackathon.format} ({hackathon.location || 'Online'})</span>
        </div>
      </div>

      {/* Hero Header Card */}
      <div className="relative rounded-2xl bg-white border border-border-subtle overflow-hidden shadow-card">
        <div className="relative h-60 sm:h-72 w-full bg-surface-secondary">
          <img
            src={hackathon.banner}
            alt={hackathon.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/20 to-transparent" />

          <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
            <button
              onClick={() => toggleBookmark(hackathon.id)}
              className={`p-2.5 rounded-xl backdrop-blur-md transition-all ${
                isBookmarked
                  ? 'bg-white text-brand-500 shadow-sm'
                  : 'bg-black/30 text-white hover:bg-black/50'
              }`}
              title="Bookmark hackathon"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                addToast({
                  type: 'success',
                  title: 'Link Copied',
                  message: 'Event link copied to clipboard.'
                });
              }}
              className="p-2.5 rounded-xl backdrop-blur-md bg-black/30 hover:bg-black/50 text-white transition-colors"
              title="Share event link"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex items-center gap-2.5">
                {renderPersonAvatar(hackathon.organizer?.avatar, hackathon.organizer?.name)}
                <span className="text-xs font-semibold text-ink-primary">
                  {hackathon.organizer?.name || 'Community Organizer'}
                </span>
                {hackathon.organizer?.verified && (
                  <span className="text-[11px] text-brand-500 inline-flex items-center gap-0.5">
                    <ShieldCheck className="w-3.5 h-3.5" /> Community Host
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-ink-primary tracking-tight">
                {hackathon.title}
              </h1>

              <p className="text-sm text-ink-secondary leading-relaxed">
                {hackathon.tagline}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted pt-1">
                <div className="flex items-center gap-1.5 text-ink-primary font-medium">
                  <Users className="w-4 h-4 text-brand-500" />
                  <span>{hackathon.participantsCount?.toLocaleString() || 0} participants registered</span>
                </div>
                <span>•</span>
                <span>{isSoloCompetition ? 'Solo Competition (1 builder)' : `Max ${hackathon.teamSizeMax || 4} per team`}</span>
                <span>•</span>
                <span>{hackathon.format}</span>
              </div>
            </div>

            {/* Registration CTA Card */}
            <div className="p-5 rounded-xl bg-surface-warm border border-surface-warm-border shrink-0 text-left md:text-right space-y-3 w-full md:w-auto">
              <div>
                <span className="text-xs text-ink-muted block">Format & Location</span>
                <span className="text-base font-bold text-ink-primary">
                  {hackathon.format} • {hackathon.location || 'Online'}
                </span>
              </div>

              <div className="pt-1 space-y-2">
                {isRegistered ? (
                  <>
                    <Button
                      variant="primary"
                      size="md"
                      className="w-full"
                      onClick={() => setSubmissionModalOpen(true)}
                    >
                      Submit Project
                    </Button>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" className="flex-1" icon={CheckCircle2} disabled>
                        Registered
                      </Button>
                      <button
                        onClick={() => leaveHackathon(hackathon.id)}
                        className="text-xs text-ink-muted hover:text-red-500 underline px-1 py-1"
                      >
                        Leave
                      </button>
                    </div>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full"
                    icon={Sparkles}
                    onClick={() => setRegisterModalOpen(true)}
                  >
                    Join Hackathon
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-surface-secondary border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <CountdownTimer
              targetDate={hackathon.registrationDeadline || hackathon.endDate}
              label="Registration Window Closes In"
            />
            <div className="flex items-center gap-3 text-ink-muted">
              <span>Starts: {hackathon.startDate ? new Date(hackathon.startDate).toLocaleDateString() : 'Active'}</span>
              <span>•</span>
              <span>Ends: {hackathon.endDate ? new Date(hackathon.endDate).toLocaleDateString() : 'TBD'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <Tabs
        tabs={tabs}
        activeTab={activeTab}
        onChange={(tabId) => {
          setActiveTab(tabId);
          setSearchParams({ tab: tabId });
        }}
      />

      {/* Tab Panels */}
      <div className="space-y-8">
        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="space-y-4">
                <h3 className="text-base font-bold text-ink-primary">About this Hackathon</h3>
                <p className="text-sm text-ink-secondary leading-relaxed whitespace-pre-line">
                  {hackathon.description}
                </p>
              </Card>

              {/* Challenge Format & Assigned Problem Card */}
              <Card className="bg-surface-warm border border-surface-warm-border space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${typeMeta.badgeClass}`}>
                    Type {typeMeta.code}: {typeMeta.label}
                  </span>
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {typeMeta.description}
                </p>
                {hackathon.problemStatement && (hackathon.hackathonType === 'organizer_problem' || hackathon.hackathonType === 'solo') && (
                  <div className="p-4 rounded-xl bg-white border border-border-subtle space-y-1.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-brand-500">
                      {hackathon.hackathonType === 'solo' ? 'Solo Problem Prompt' : 'Organizer Problem Statement'}
                    </h4>
                    <p className="text-sm text-ink-primary leading-relaxed whitespace-pre-line">
                      {hackathon.problemStatement}
                    </p>
                  </div>
                )}
              </Card>

              {hackathon.submissions && hackathon.submissions.length > 0 && (
                <Card className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-ink-primary">
                      Submitted Projects ({hackathon.submissions.length})
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {hackathon.submissions.map((sub) => (
                      <div key={sub.id} className="p-4 rounded-xl bg-surface-secondary border border-border-subtle space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-sm font-bold text-ink-primary">{sub.title}</h4>
                          {sub.submittedBy && (
                            <span className="text-xs text-ink-muted">by {sub.submittedBy}</span>
                          )}
                        </div>
                        {sub.description && (
                          <p className="text-xs text-ink-secondary leading-relaxed">{sub.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                          {sub.repoUrl && (
                            <a
                              href={sub.repoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-brand-500 font-medium hover:underline"
                            >
                              <Code2 className="w-3.5 h-3.5" />
                              GitHub Repo
                            </a>
                          )}
                          {sub.liveDemoUrl && (
                            <a
                              href={sub.liveDemoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-600 font-medium hover:underline"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              Live Demo
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {hackathon.judgingCriteria && hackathon.judgingCriteria.length > 0 && (
                <Card className="space-y-4">
                  <h3 className="text-base font-bold text-ink-primary">Evaluation & Feedback Areas</h3>
                  <div className="space-y-4">
                    {hackathon.judgingCriteria.map((crit, idx) => (
                      <div key={idx} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-ink-primary">{crit.title}</span>
                          <span className="text-brand-500 font-mono">{crit.weight}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-surface-secondary overflow-hidden">
                          <div
                            className="h-full bg-brand-500 rounded-full"
                            style={{ width: `${crit.weight}%` }}
                          />
                        </div>
                        <p className="text-xs text-ink-muted">{crit.description}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>

            {/* Right sidebar */}
            <div className="space-y-6">
              <Card className="space-y-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Tags & Domains
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {(hackathon.tags || []).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-1 rounded-md bg-surface-secondary text-ink-secondary border border-border-subtle"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Card>

              <Card className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Organizer Information
                </h4>
                <div className="space-y-2 text-xs text-ink-secondary">
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Host:</span>
                    <span className="text-ink-primary font-medium">{hackathon.organizer?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Type:</span>
                    <span className="text-ink-primary">{hackathon.organizer?.type || 'Community'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink-muted">Active Teams:</span>
                    <span className="text-brand-500 font-semibold">{hackathon.squads?.length || 0}</span>
                  </div>
                </div>
              </Card>

              {!isSoloCompetition ? (
                <div className="p-5 rounded-xl bg-surface-warm border border-surface-warm-border space-y-3">
                  <h4 className="text-sm font-bold text-ink-primary">Looking for teammates?</h4>
                  <p className="text-xs text-ink-secondary">
                    Browse community teams looking for builders or start your own team right now.
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => setActiveTab('squads')}
                  >
                    View Teams
                  </Button>
                </div>
              ) : (
                <div className="p-5 rounded-xl bg-sky-50 border border-sky-200 space-y-2">
                  <h4 className="text-sm font-bold text-ink-primary">Solo Problem Format</h4>
                  <p className="text-xs text-ink-secondary">
                    Participants solve and submit individually in this hackathon.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Timeline */}
        {activeTab === 'timeline' && (
          <Card className="space-y-6 max-w-4xl mx-auto">
            <h3 className="text-lg font-bold text-ink-primary pb-2 border-b border-border-subtle">
              Schedule & Milestones
            </h3>

            {hackathon.timeline && hackathon.timeline.length > 0 ? (
              <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-border-subtle">
                {hackathon.timeline.map((item, idx) => (
                  <div key={idx} className="relative group">
                    <span
                      className={`
                        absolute -left-6 top-1.5 w-4 h-4 rounded-full border-2 transition-colors
                        ${item.completed
                          ? 'bg-brand-500 border-white ring-2 ring-brand-200'
                          : 'bg-white border-border-subtle'
                        }
                      `}
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold text-brand-500">
                          {item.date} • {item.time}
                        </span>
                        {item.completed && (
                          <Badge variant="live" size="sm">COMPLETED</Badge>
                        )}
                      </div>
                      <h4 className="text-base font-semibold text-ink-primary">{item.title}</h4>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-muted py-4">No schedule milestones have been added yet.</p>
            )}
          </Card>
        )}

        {/* Tab 3: Tracks */}
        {activeTab === 'tracks' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-ink-primary">Challenge Tracks</h3>
              <p className="text-xs text-ink-secondary">
                Choose a focus area for your hackathon submission.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {(hackathon.tracks || []).map((track) => (
                <Card key={track.id} className="space-y-3 hover:border-brand-300 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-base font-bold text-ink-primary">{track.name}</h4>
                  </div>
                  <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                    {track.description}
                  </p>
                  <div className="pt-2 border-t border-border-subtle flex justify-between items-center text-xs text-ink-muted">
                    <span>Open to all participants</span>
                    <span className="text-brand-500 font-medium">Collaborative Track</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Tab 4: Teams / Squads */}
        {activeTab === 'squads' && (
          <div className="space-y-6">
            {isSoloCompetition ? (
              <div className="p-8 rounded-xl bg-white border border-border-subtle text-center space-y-3 shadow-card">
                <Users className="w-8 h-8 text-sky-600 mx-auto" />
                <h4 className="text-base font-semibold text-ink-primary">Solo Problem-Solving Competition</h4>
                <p className="text-xs text-ink-secondary max-w-md mx-auto">
                  This hackathon uses Type C (Problems to Solve Solo). Every participant competes individually and submits their own solution.
                </p>
              </div>
            ) : (
              <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-ink-primary">Community Teams</h3>
                <p className="text-xs text-ink-secondary">
                  Connect with participants looking for collaborators or form your own team.
                </p>
              </div>

              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => setTeamModalOpen(true)}
              >
                Create a Team
              </Button>
            </div>

            {hackathon.squads && hackathon.squads.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {hackathon.squads.map((squad) => (
                  <Card key={squad.id} className="space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          {renderPersonAvatar(squad.leadAvatar, squad.lead)}
                          <div>
                            <h4 className="text-sm font-semibold text-ink-primary">{squad.name}</h4>
                            <span className="text-[11px] text-ink-muted">Lead: {squad.lead}</span>
                          </div>
                        </div>

                        <span className="text-xs px-2 py-0.5 rounded bg-surface-secondary text-ink-secondary">
                          {squad.membersCount}/{squad.maxMembers}
                        </span>
                      </div>

                      <p className="text-xs text-ink-secondary leading-relaxed line-clamp-2">
                        {squad.projectIdea}
                      </p>

                      <div className="space-y-1.5 pt-1">
                        <span className="text-[11px] font-semibold text-ink-muted block">
                          Looking for:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {(squad.seekingRoles || []).map((role, rIdx) => (
                            <span
                              key={rIdx}
                              className="text-[11px] px-2 py-0.5 rounded bg-brand-50 text-brand-500 border border-brand-100"
                            >
                              {role}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-border-subtle">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="w-full"
                        disabled={squad.membersCount >= squad.maxMembers}
                        onClick={() => joinSquad(hackathon.id, squad.id)}
                      >
                        {squad.membersCount >= squad.maxMembers ? 'Team Full' : 'Request to Join'}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-white border border-border-subtle text-center space-y-3 shadow-card">
                <Users className="w-8 h-8 text-ink-muted mx-auto" />
                <h4 className="text-base font-semibold text-ink-primary">No teams formed yet</h4>
                <p className="text-xs text-ink-secondary">Be the first to create a team and invite your friends!</p>
                <Button size="sm" variant="primary" onClick={() => setTeamModalOpen(true)}>
                  Create the First Team
                </Button>
              </div>
            )}
              </>
            )}
          </div>
        )}

        {/* Tab 5: Rules */}
        {activeTab === 'rules' && (
          <Card className="space-y-6 max-w-4xl mx-auto">
            <h3 className="text-lg font-bold text-ink-primary pb-2 border-b border-border-subtle">
              Community Guidelines & Participation Rules
            </h3>

            <div className="space-y-4">
              {(hackathon.rules || [
                'All projects should be built during the hackathon period.',
                'Collaborative and respectful communication is expected at all times.',
                'Open-source libraries and AI tools are welcomed.',
                'Present your work and share what you learned with the community.'
              ]).map((rule, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm text-ink-secondary">
                  <span className="w-5 h-5 rounded-full bg-brand-50 border border-brand-200 flex items-center justify-center text-xs font-semibold text-brand-500 shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{rule}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-border-subtle space-y-2">
              <h4 className="text-sm font-bold text-ink-primary">Intellectual Property & Ownership</h4>
              <p className="text-xs text-ink-secondary leading-relaxed">
                Participants retain 100% full ownership of any project or code they build. HackOn is an open platform dedicated to helping you create, collaborate, and learn.
              </p>
            </div>
          </Card>
        )}
      </div>

      <RegistrationModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        hackathon={hackathon}
      />

      <TeamFinderModal
        isOpen={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
        hackathon={hackathon}
      />

      <SubmissionModal
        isOpen={submissionModalOpen}
        onClose={() => setSubmissionModalOpen(false)}
        hackathon={hackathon}
      />
    </div>
  );
}
