import React from 'react';
import { Link } from 'react-router-dom';
import { useHackathon } from '../context/HackathonContext';
import {
  Trophy,
  Code2,
  Target,
  Users,
  ArrowRight,
  Flame,
  TrendingUp,
  Award,
  Plus,
  Sparkles,
  Calendar,
  LogIn
} from 'lucide-react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import { getTimeRemaining, getInitials } from '../utils/helpers';

export default function Dashboard() {
  const { user, isAuthenticated, openAuthModal, hackathons, challenges } = useHackathon();

  const registeredHackathons = hackathons.filter((h) =>
    user.registeredHackathons.includes(h.id)
  );

  const recommendedHackathons = hackathons
    .filter((h) => !user.registeredHackathons.includes(h.id))
    .slice(0, 2);

  const statsCards = [
    {
      label: 'Community Standing',
      value: user.globalRank === '-' ? 'New Builder' : `#${user.globalRank}`,
      sub: 'Active participant profile',
      icon: Trophy,
      color: 'text-brand-500',
      bg: 'bg-brand-50'
    },
    {
      label: 'Skill Rating',
      value: `${user.rating} ELO`,
      sub: `${user.tier || 'Builder'} Level`,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50'
    },
    {
      label: 'Active Hackathons',
      value: `${registeredHackathons.length}`,
      sub: 'In progress / Registered',
      icon: Target,
      color: 'text-sky-600',
      bg: 'bg-sky-50'
    },
    {
      label: 'AI Builds & Streak',
      value: `${user.streakDays || 0} Days`,
      sub: user.streakDays > 0 ? 'Active AI project momentum' : 'Build an AI project to start',
      icon: Flame,
      color: 'text-amber-600',
      bg: 'bg-amber-50'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Guest Sign In Notice */}
      {!isAuthenticated && (
        <div className="p-4 rounded-xl bg-brand-50 border border-brand-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h4 className="text-sm font-bold text-ink-primary">Sign in to save your hackathons and AI projects</h4>
            <p className="text-xs text-ink-secondary">
              Create an account or sign in to create hackathons, join teams, and earn XP for Solo AI challenges.
            </p>
          </div>
          <Button size="sm" variant="primary" icon={LogIn} onClick={openAuthModal} className="shrink-0">
            Sign In / Register
          </Button>
        </div>
      )}

      {/* Welcome Header Banner */}
      <div className="relative rounded-2xl bg-surface-warm border border-surface-warm-border p-6 sm:p-8 shadow-card">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-brand-200 shadow-warm-sm"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-brand-500 text-white border-2 border-brand-200 shadow-warm-sm flex items-center justify-center text-xl sm:text-2xl font-extrabold shrink-0">
                {getInitials(user.name)}
              </div>
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">{user.name}</h1>
                <Badge variant="electric" size="sm">
                  {user.tier || 'Builder'}
                </Badge>
              </div>
              <p className="text-xs sm:text-sm text-ink-secondary">
                {user.title} • {user.affiliation}
              </p>
              <div className="flex items-center gap-3 text-xs text-ink-muted pt-1">
                <span>@{user.handle}</span>
                <span>•</span>
                <span className="text-brand-500 font-semibold">{user.xp?.toLocaleString() || 0} XP Earned</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link to="/create-hackathon">
              <Button size="md" variant="primary" icon={Plus}>
                Create Hackathon
              </Button>
            </Link>
            <Link to="/solo-arena">
              <Button size="md" variant="secondary" icon={Code2}>
                AI Project Arena
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statsCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-secondary">{stat.label}</span>
                <div className={`w-8 h-8 rounded-lg ${stat.bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-ink-primary">
                {stat.value}
              </div>
              <p className="text-xs text-ink-muted">{stat.sub}</p>
            </Card>
          );
        })}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-brand-500" />
              <h2 className="text-lg font-bold text-ink-primary">My Active Hackathons</h2>
            </div>
            <span className="text-xs text-ink-secondary font-medium">
              {registeredHackathons.length} registered
            </span>
          </div>

          {registeredHackathons.length === 0 ? (
            <div className="p-8 rounded-xl bg-white border border-border-subtle text-center space-y-4 shadow-card">
              <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center mx-auto text-brand-500">
                <Calendar className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-ink-primary">No active hackathons yet</h3>
                <p className="text-sm text-ink-secondary max-w-md mx-auto">
                  You haven't joined or created a hackathon yet. Discover community events or start one anytime with your friends.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Link to="/hackathons">
                  <Button size="sm" variant="primary">Explore Hackathons</Button>
                </Link>
                <Link to="/create-hackathon">
                  <Button size="sm" variant="outline">Create a Hackathon</Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {registeredHackathons.map((hackathon) => {
                const remaining = getTimeRemaining(hackathon.endDate);
                const squad = (user.squadMemberships || []).find((s) => s.hackathonId === hackathon.id);

                return (
                  <Card key={hackathon.id} className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={hackathon.status === 'live' ? 'live' : 'default'} size="sm">
                            {hackathon.status.toUpperCase()}
                          </Badge>
                          <span className="text-xs text-ink-muted">
                            {hackathon.format}
                          </span>
                        </div>
                        <Link to={`/hackathons/${hackathon.id}`}>
                          <h3 className="text-base font-semibold text-ink-primary hover:text-brand-500 transition-colors">
                            {hackathon.title}
                          </h3>
                        </Link>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-xs text-ink-muted block">Time Remaining</span>
                        <span className="text-sm font-semibold text-brand-500">
                          {remaining.isPast ? 'Ended' : `${remaining.days}d ${remaining.hours}h ${remaining.minutes}m`}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 bg-surface-secondary rounded-lg border border-border-subtle flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-brand-500" />
                        <span className="text-ink-secondary">Your Team:</span>
                        <span className="font-semibold text-ink-primary">
                          {squad ? squad.teamName : 'Solo Builder'}
                        </span>
                        {squad && (
                          <span className="text-ink-muted">({squad.role})</span>
                        )}
                      </div>
                      <Link to={`/hackathons/${hackathon.id}?tab=squads`} className="text-brand-500 font-medium hover:underline">
                        Manage Team
                      </Link>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-border-subtle text-xs">
                      <span className="text-ink-muted">
                        Max {hackathon.teamSizeMax || 4} members per team
                      </span>

                      <Link to={`/hackathons/${hackathon.id}`}>
                        <Button size="sm" variant="outline">
                          View Event
                        </Button>
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Recommended Hackathons */}
          <div className="pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink-primary uppercase tracking-wider">
                Discover Hackathons
              </h3>
              <Link to="/hackathons" className="text-xs font-semibold text-brand-500 hover:underline">
                Explore all
              </Link>
            </div>

            {recommendedHackathons.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {recommendedHackathons.map((h) => (
                  <div key={h.id} className="p-4 rounded-xl bg-white border border-border-subtle space-y-3 shadow-card">
                    <div>
                      <span className="text-[11px] font-semibold text-brand-500">{h.format}</span>
                      <h4 className="text-sm font-semibold text-ink-primary line-clamp-1 mt-0.5">{h.title}</h4>
                    </div>
                    <p className="text-xs text-ink-secondary line-clamp-2">{h.tagline}</p>
                    <div className="pt-2 flex justify-between items-center border-t border-border-subtle">
                      <span className="text-xs text-ink-muted">{h.participantsCount || 0} builders</span>
                      <Link to={`/hackathons/${h.id}`}>
                        <Button size="sm" variant="ghost" icon={ArrowRight} iconPosition="right">
                          View
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-white border border-border-subtle text-center text-xs text-ink-muted shadow-card">
                No community hackathons available right now. You can <Link to="/create-hackathon" className="text-brand-500 font-semibold hover:underline">create your own hackathon</Link> anytime!
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Featured AI Project Challenge & Activity */}
        <div className="space-y-6">
          {challenges.length > 0 ? (
            <Card className="bg-surface-warm border border-surface-warm-border space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Featured AI Project
                </span>
                <Badge variant="purple" size="sm">{challenges[0].difficulty}</Badge>
              </div>

              <div>
                <h3 className="text-base font-semibold text-ink-primary">{challenges[0].title}</h3>
                <p className="text-xs text-ink-secondary mt-1 line-clamp-2">
                  {challenges[0].description}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-ink-muted pt-1">
                <span>Reward: +{challenges[0].xpReward} XP</span>
                <span>{challenges[0].timeLimitMinutes} min build</span>
              </div>

              <Link to={`/solo-arena?challenge=${challenges[0].id}`} className="block w-full">
                <Button size="sm" variant="primary" className="w-full">
                  Build Project
                </Button>
              </Link>
            </Card>
          ) : (
            <Card className="bg-surface-warm border border-surface-warm-border space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-brand-500 uppercase tracking-wider">
                <Code2 className="w-4 h-4" />
                <span>Solo AI Project Arena</span>
              </div>
              <h3 className="text-base font-semibold text-ink-primary">Build with AI</h3>
              <p className="text-xs text-ink-secondary">
                Ship practical AI developer projects — agents, RAG copilots, and NL-to-SQL apps — on your own schedule.
              </p>
              <Link to="/solo-arena" className="block w-full pt-1">
                <Button size="sm" variant="outline" className="w-full">
                  Open AI Project Arena
                </Button>
              </Link>
            </Card>
          )}

          {/* Recent Activity */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-sm font-bold text-ink-primary">Recent Activity</h3>
              <span className="text-xs text-ink-muted">Updates</span>
            </div>

            {(user.recentActivity || []).length > 0 ? (
              <div className="space-y-3">
                {user.recentActivity.map((act) => (
                  <div key={act.id} className="flex items-start justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <p className="text-ink-primary font-medium leading-snug">{act.title}</p>
                      <span className="text-[11px] text-ink-muted">{act.time}</span>
                    </div>
                    {act.xp && (
                      <span className="shrink-0 font-semibold text-[11px] text-brand-500">
                        {act.xp}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-muted py-3 text-center">
                No recent activity recorded yet. Join a hackathon or build an AI project to get started!
              </p>
            )}
          </Card>

          {/* Achievements */}
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <h3 className="text-sm font-bold text-ink-primary">Achievements</h3>
              <Link to="/profile" className="text-xs font-medium text-brand-500 hover:underline">
                View all ({user.badges?.length || 0})
              </Link>
            </div>

            {(user.badges || []).length > 0 ? (
              <div className="grid grid-cols-2 gap-2.5">
                {user.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="p-2.5 rounded-lg bg-surface-secondary border border-border-subtle flex items-center gap-2.5"
                  >
                    <Award className="w-5 h-5 text-brand-500 shrink-0" />
                    <div className="min-w-0">
                      <h5 className="text-xs font-semibold text-ink-primary truncate">{badge.name}</h5>
                      <span className="text-[10px] text-ink-muted">{badge.rarity}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-muted py-3 text-center">
                Complete AI projects or participate in hackathons to earn achievement badges.
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
