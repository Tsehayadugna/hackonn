import React, { useState, useEffect } from 'react';
import { useHackathon } from '../context/HackathonContext';
import {
  Trophy,
  Code2,
  Award,
  MapPin,
  GraduationCap,
  Edit3,
  CheckCircle2,
  LogIn
} from 'lucide-react';
import { GithubIcon, TwitterIcon, LinkedinIcon } from '../components/common/SocialIcons';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Badge from '../components/common/Badge';
import Tabs from '../components/common/Tabs';
import Modal from '../components/common/Modal';
import { Input, Textarea } from '../components/common/Input';
import { Link } from 'react-router-dom';
import { getInitials } from '../utils/helpers';

export default function Profile() {
  const { user, isAuthenticated, openAuthModal, hackathons, challenges, updateUserProfile } = useHackathon();
  const [activeTab, setActiveTab] = useState('overview');
  const [editModalOpen, setEditModalOpen] = useState(false);

  const [editForm, setEditForm] = useState({
    name: user.name || '',
    title: user.title || '',
    affiliation: user.affiliation || '',
    location: user.location || '',
    bio: user.bio || '',
    availableForTeams: user.availableForTeams ?? true
  });

  useEffect(() => {
    setEditForm({
      name: user.name || '',
      title: user.title || '',
      affiliation: user.affiliation || '',
      location: user.location || '',
      bio: user.bio || '',
      availableForTeams: user.availableForTeams ?? true
    });
  }, [user, editModalOpen]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const ok = await updateUserProfile(editForm);
    if (ok) {
      setEditModalOpen(false);
    }
  };

  const registeredHackathons = hackathons.filter((h) =>
    user.registeredHackathons.includes(h.id)
  );

  const solvedChallenges = challenges.filter((c) =>
    user.solvedChallengeIds.includes(c.id)
  );

  const tabs = [
    { id: 'overview', label: 'Overview & Activity' },
    { id: 'competitions', label: `Hackathons (${registeredHackathons.length})` },
    { id: 'challenges', label: `AI Projects (${solvedChallenges.length})` },
    { id: 'badges', label: `Achievements (${user.badges?.length || 0})` }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Profile Header Card */}
      <div className="relative rounded-2xl bg-surface-warm border border-surface-warm-border p-6 sm:p-8 overflow-hidden shadow-card">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className="relative">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-brand-200 shadow-warm-sm"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-brand-500 text-white border-2 border-brand-200 shadow-warm-sm flex items-center justify-center text-2xl font-extrabold">
                  {getInitials(user.name)}
                </div>
              )}
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 ring-4 ring-white" />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">{user.name}</h1>
                <Badge variant="electric" size="md">
                  {user.tier || 'Builder'}
                </Badge>
                {user.availableForTeams && (
                  <Badge variant="live" size="sm">
                    OPEN TO TEAMS
                  </Badge>
                )}
              </div>

              <p className="text-xs sm:text-sm text-ink-secondary font-medium">
                {user.title}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-ink-muted pt-1">
                <span className="flex items-center gap-1.5 text-ink-secondary">
                  <GraduationCap className="w-4 h-4 text-brand-500" />
                  {user.affiliation}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-ink-muted" />
                  {user.location}
                </span>
                <span className="text-ink-muted">@{user.handle}</span>
              </div>

              <p className="text-xs sm:text-sm text-ink-secondary max-w-2xl leading-relaxed pt-2">
                {user.bio}
              </p>

              {/* Social links */}
              <div className="flex items-center gap-3 pt-2">
                {user.socials?.github && (
                  <a
                    href={user.socials.github}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-white border border-border-subtle text-ink-muted hover:text-brand-500 hover:border-brand-300 transition-colors"
                  >
                    <GithubIcon className="w-4 h-4" />
                  </a>
                )}
                {user.socials?.twitter && (
                  <a
                    href={user.socials.twitter}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-white border border-border-subtle text-ink-muted hover:text-brand-500 hover:border-brand-300 transition-colors"
                  >
                    <TwitterIcon className="w-4 h-4" />
                  </a>
                )}
                {user.socials?.linkedin && (
                  <a
                    href={user.socials.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg bg-white border border-border-subtle text-ink-muted hover:text-brand-500 hover:border-brand-300 transition-colors"
                  >
                    <LinkedinIcon className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-3 shrink-0">
            {isAuthenticated ? (
              <Button
                size="sm"
                variant="outline"
                icon={Edit3}
                onClick={() => setEditModalOpen(true)}
              >
                Edit Profile
              </Button>
            ) : (
              <Button
                size="sm"
                variant="primary"
                icon={LogIn}
                onClick={openAuthModal}
              >
                Sign In to Edit
              </Button>
            )}
          </div>
        </div>

        {/* Quick Highlights Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 mt-6 border-t border-border-subtle">
          <div>
            <span className="text-[11px] text-ink-muted block">Community Standing</span>
            <span className="text-lg font-bold text-brand-500">
              {user.globalRank === '-' ? 'New Builder' : `#${user.globalRank}`}
            </span>
          </div>
          <div>
            <span className="text-[11px] text-ink-muted block">Skill Rating</span>
            <span className="text-lg font-bold text-ink-primary">{user.rating} ELO</span>
          </div>
          <div>
            <span className="text-[11px] text-ink-muted block">Events Won</span>
            <span className="text-lg font-bold text-amber-600">{user.hackathonsWon || 0}</span>
          </div>
          <div>
            <span className="text-[11px] text-ink-muted block">Daily Streak</span>
            <span className="text-lg font-bold text-ink-primary">{user.streakDays || 0} Days</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* Tab Panels */}
      <div className="space-y-8">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-ink-primary">
                    4-Week Activity Heatmap
                  </h3>
                  <span className="text-xs text-ink-muted">28 Days History</span>
                </div>

                <div className="grid grid-cols-7 gap-2 p-3 bg-surface-secondary rounded-xl border border-border-subtle">
                  {(user.contributionHeatmap || []).map((level, i) => {
                    const colors = [
                      'bg-white border border-border-subtle',
                      'bg-brand-50 border border-brand-200',
                      'bg-brand-100',
                      'bg-brand-300 text-white',
                      'bg-brand-500 shadow-warm-sm'
                    ];
                    return (
                      <div
                        key={i}
                        className={`h-8 rounded-md ${colors[level] || colors[0]} transition-transform hover:scale-105`}
                        title={`Day ${i + 1}: Level ${level} activity`}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-[11px] text-ink-muted">
                  <span>Less active</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-white border border-border-subtle" />
                    <span className="w-2.5 h-2.5 rounded bg-brand-50 border border-brand-200" />
                    <span className="w-2.5 h-2.5 rounded bg-brand-100" />
                    <span className="w-2.5 h-2.5 rounded bg-brand-300" />
                    <span className="w-2.5 h-2.5 rounded bg-brand-500" />
                  </div>
                  <span>More active</span>
                </div>
              </Card>

              <Card className="space-y-4">
                <h3 className="text-sm font-bold text-ink-primary">
                  Technical Proficiencies
                </h3>

                {(user.skills || []).length > 0 ? (
                  <div className="space-y-3.5">
                    {user.skills.map((skill) => (
                      <div key={skill.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-ink-secondary font-medium">{skill.name}</span>
                          <span className="text-brand-500 font-semibold">{skill.level}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-surface-secondary overflow-hidden">
                          <div
                            className="h-full bg-brand-500 rounded-full"
                            style={{ width: `${skill.level}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted py-3 text-center">
                    No skills listed yet. Edit your profile to showcase your tech stack.
                  </p>
                )}
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="space-y-4">
                <h3 className="text-sm font-bold text-ink-primary">Team Memberships</h3>

                {(user.squadMemberships || []).length > 0 ? (
                  <div className="space-y-3">
                    {user.squadMemberships.map((squad, i) => (
                      <div key={i} className="p-3 bg-surface-secondary border border-border-subtle rounded-lg space-y-1">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-semibold text-ink-primary">{squad.teamName}</h4>
                          <span className="text-[10px] text-brand-500 font-medium">{squad.membersCount} members</span>
                        </div>
                        <p className="text-[11px] text-ink-secondary">{squad.hackathonTitle}</p>
                        <span className="text-[10px] text-ink-muted block pt-1">Role: {squad.role}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted py-3 text-center">
                    Not currently in any teams. Join or create teams in active hackathons!
                  </p>
                )}
              </Card>

              <Card className="space-y-3">
                <h3 className="text-sm font-bold text-ink-primary">Preferred Roles</h3>
                {(user.lookingForRoles || []).length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {user.lookingForRoles.map((role) => (
                      <span
                        key={role}
                        className="text-xs px-2.5 py-1 rounded bg-brand-50 text-brand-500 border border-brand-100"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted py-2">
                    Open to all collaborative roles.
                  </p>
                )}
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'competitions' && (
          <div className="space-y-4">
            {registeredHackathons.length > 0 ? (
              registeredHackathons.map((h) => (
                <Card key={h.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant={h.status === 'live' ? 'live' : 'default'} size="sm">
                        {h.status.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-ink-muted">{h.format}</span>
                    </div>
                    <Link to={`/hackathons/${h.id}`}>
                      <h3 className="text-base font-semibold text-ink-primary hover:text-brand-500 transition-colors">
                        {h.title}
                      </h3>
                    </Link>
                    <p className="text-xs text-ink-secondary">{h.organizer?.name} • {h.location || 'Online'}</p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Link to={`/hackathons/${h.id}`}>
                      <Button size="sm" variant="outline">
                        View Event
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))
            ) : (
              <div className="p-8 rounded-xl bg-white border border-border-subtle text-center space-y-3 shadow-card">
                <Trophy className="w-8 h-8 text-ink-muted mx-auto" />
                <h4 className="text-base font-semibold text-ink-primary">No hackathons joined yet</h4>
                <p className="text-xs text-ink-secondary">Join or create a hackathon to start collaborating with others.</p>
                <Link to="/hackathons">
                  <Button size="sm" variant="primary">
                    Browse Hackathons
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 'challenges' && (
          <div className="space-y-4">
            {solvedChallenges.length > 0 ? (
              solvedChallenges.map((c) => (
                <Card key={c.id} className="flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Built
                      </span>
                      <span className="text-xs text-ink-muted">•</span>
                      <span className="text-xs text-ink-secondary">{c.difficulty}</span>
                    </div>
                    <h3 className="text-base font-semibold text-ink-primary">{c.title}</h3>
                    <p className="text-xs text-ink-muted">{c.category}</p>
                  </div>

                  <div className="flex items-center gap-4 text-right text-xs">
                    <div>
                      <span className="text-ink-muted block text-[10px]">Reward</span>
                      <span className="text-brand-500 font-bold">+{c.xpReward} XP</span>
                    </div>
                    <Link to={`/solo-arena?challenge=${c.id}`}>
                      <Button size="sm" variant="ghost">
                        Review
                      </Button>
                    </Link>
                  </div>
                </Card>
              ))
            ) : (
              <div className="p-8 rounded-xl bg-white border border-border-subtle text-center space-y-3 shadow-card">
                <Code2 className="w-8 h-8 text-ink-muted mx-auto" />
                <h4 className="text-base font-semibold text-ink-primary">No solo AI projects completed yet</h4>
                <p className="text-xs text-ink-secondary">Build real developer tools with AI in the Solo Arena anytime.</p>
                <Link to="/solo-arena">
                  <Button size="sm" variant="primary">
                    Open AI Project Arena
                  </Button>
                </Link>
              </div>
            )}
          </div>
        )}

        {activeTab === 'badges' && (
          <div>
            {(user.badges || []).length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {user.badges.map((b) => (
                  <Card key={b.id} className="text-center space-y-3 p-6 border-brand-200">
                    <div className="w-14 h-14 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center mx-auto text-brand-500 shadow-warm-sm">
                      <Award className="w-7 h-7" />
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-ink-primary">{b.name}</h4>
                      <Badge variant="purple" size="sm" className="mt-1">{b.rarity}</Badge>
                    </div>
                    <p className="text-xs text-ink-secondary leading-relaxed">{b.description}</p>
                    <span className="text-[10px] text-ink-muted block pt-1">Unlocked {b.dateEarned}</span>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="p-8 rounded-xl bg-white border border-border-subtle text-center space-y-3 shadow-card">
                <Award className="w-8 h-8 text-ink-muted mx-auto" />
                <h4 className="text-base font-semibold text-ink-primary">No achievement badges unlocked yet</h4>
                <p className="text-xs text-ink-secondary">Earn badges by completing AI projects and participating in hackathons.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Edit Profile"
        subtitle="Update your name, bio, and team availability preferences."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <Input
            label="Full Name"
            value={editForm.name}
            onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            required
          />

          <Input
            label="Title / Headline"
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            placeholder="e.g. CS Student, AI Builder"
            required
          />

          <Input
            label="Affiliation / University"
            value={editForm.affiliation}
            onChange={(e) => setEditForm({ ...editForm, affiliation: e.target.value })}
            placeholder="e.g. University CS Club, Independent Developer"
            required
          />

          <Input
            label="Location"
            value={editForm.location}
            onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
            placeholder="e.g. San Francisco, CA or Remote"
            required
          />

          <Textarea
            label="Bio & Interests"
            value={editForm.bio}
            onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
            rows={3}
            required
          />

          <div className="flex items-center gap-2 pt-1">
            <input
              type="checkbox"
              id="availableForTeams"
              checked={editForm.availableForTeams}
              onChange={(e) => setEditForm({ ...editForm, availableForTeams: e.target.checked })}
              className="rounded border-border-subtle text-brand-500 focus:ring-brand-500"
            />
            <label htmlFor="availableForTeams" className="text-xs text-ink-secondary cursor-pointer">
              Mark profile as "Open to Teams"
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-subtle">
            <Button variant="ghost" type="button" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
