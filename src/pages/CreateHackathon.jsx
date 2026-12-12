import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useHackathon } from '../context/HackathonContext';
import {
  Plus,
  Trash2,
  Sparkles,
  ShieldCheck,
  Eye,
  Lightbulb,
  FileWarning,
  User
} from 'lucide-react';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import { Input, Textarea, Select } from '../components/common/Input';
import Badge from '../components/common/Badge';
import { getInitials } from '../utils/helpers';
import { HACKATHON_TYPES, getHackathonTypeMeta } from '../utils/hackathonTypes';

const TYPE_ICONS = {
  bring_your_own: Lightbulb,
  organizer_problem: FileWarning,
  solo: User
};

export default function CreateHackathon() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { createHackathon, user, addToast } = useHackathon();

  const todayIso = new Date().toISOString().split('T')[0];
  const weekAheadIso = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const paramType = searchParams.get('type');
  const initialType = HACKATHON_TYPES.some((t) => t.id === paramType) ? paramType : 'bring_your_own';

  const [formData, setFormData] = useState({
    title: '',
    tagline: '',
    description: '',
    hackathonType: initialType,
    problemStatement: '',
    hostName: user?.name && user.id !== 'usr-guest' ? user.name : '',
    hostType: 'University Club',
    hostAvatar: '',
    banner: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    format: 'Virtual',
    location: 'Online Community',
    totalPrize: 0,
    teamSizeMax: initialType === 'solo' ? 1 : 4,
    tagsInput: '',
    registrationDeadline: weekAheadIso,
    startDate: todayIso,
    endDate: weekAheadIso
  });

  useEffect(() => {
    if (paramType && HACKATHON_TYPES.some((t) => t.id === paramType)) {
      setFormData((prev) => ({
        ...prev,
        hackathonType: paramType,
        teamSizeMax: paramType === 'solo' ? 1 : prev.teamSizeMax === 1 ? 4 : prev.teamSizeMax
      }));
    }
  }, [paramType]);

  const [tracks, setTracks] = useState([
    { id: 't-1', name: 'General Track', prize: 0, description: 'Open innovation for any creative solution or project.' }
  ]);

  const [loading, setLoading] = useState(false);
  const [activeStep, setActiveStep] = useState(1);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectType = (typeId) => {
    setFormData((prev) => ({
      ...prev,
      hackathonType: typeId,
      teamSizeMax: typeId === 'solo' ? 1 : prev.teamSizeMax === 1 ? 4 : prev.teamSizeMax
    }));
  };

  const handleAddTrack = () => {
    setTracks((prev) => [
      ...prev,
      {
        id: 't-' + Date.now(),
        name: 'New Custom Track',
        prize: 0,
        description: 'Focus area or specific theme for submissions.'
      }
    ]);
  };

  const handleUpdateTrack = (index, field, value) => {
    setTracks((prev) =>
      prev.map((t, i) => (i === index ? { ...t, [field]: value } : t))
    );
  };

  const handleRemoveTrack = (index) => {
    if (tracks.length <= 1) return;
    setTracks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.tagline.trim()) {
      addToast({
        type: 'warning',
        title: 'Missing Details',
        message: 'Please fill out the hackathon name and short tagline.'
      });
      setActiveStep(1);
      return;
    }

    if (formData.hackathonType === 'organizer_problem' && !formData.problemStatement.trim()) {
      addToast({
        type: 'warning',
        title: 'Problem Statement Required',
        message: 'Please enter the problem statement you are assigning to participants.'
      });
      setActiveStep(1);
      return;
    }

    setLoading(true);

    const tags = formData.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      tagline: formData.tagline.trim(),
      description: formData.description.trim() || formData.tagline.trim(),
      hackathonType: formData.hackathonType,
      problemStatement: formData.problemStatement.trim(),
      organizerName: formData.hostName.trim() || 'Community Organizer',
      organizerType: formData.hostType,
      organizerAvatar: formData.hostAvatar,
      banner: formData.banner,
      format: formData.format,
      location: formData.location.trim() || 'Online',
      totalPrize: Number(formData.totalPrize) || 0,
      teamSizeMax: formData.hackathonType === 'solo' ? 1 : (Number(formData.teamSizeMax) || 4),
      tags: tags.length > 0 ? tags : ['General', 'Community'],
      tracks: tracks.map((t) => ({
        name: t.name,
        description: t.description,
        prize: Number(t.prize) || 0
      })),
      registrationDeadline: formData.registrationDeadline || weekAheadIso,
      startDate: formData.startDate || todayIso,
      endDate: formData.endDate || weekAheadIso,
      timeline: [
        { date: 'Kickoff', time: '10:00 AM', title: 'Start building projects', completed: false },
        { date: 'Check-in', time: '04:00 PM', title: 'Progress sync and idea sharing', completed: false },
        { date: 'Wrap-up', time: '08:00 PM', title: 'Project showcase and submissions', completed: false }
      ]
    };

    const newId = await createHackathon(payload);
    setLoading(false);

    if (newId) {
      navigate(`/hackathons/${newId}`);
    }
  };

  const previewHostName = formData.hostName || 'Community Organizer';
  const activeTypeMeta = getHackathonTypeMeta(formData.hackathonType);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-500">
          <Sparkles className="w-4 h-4 text-brand-500" />
          <span>On-Demand Event Creator</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-primary">
          Create a Hackathon
        </h1>
        <p className="text-sm text-ink-secondary max-w-2xl">
          Choose whether participants bring their own solution, solve a problem you assign, or tackle problems solo.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Columns: Multi-step Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step indicators */}
          <div className="flex items-center gap-2 border-b border-border-subtle pb-4 text-xs font-semibold">
            {[
              { step: 1, title: 'Type & Basics' },
              { step: 2, title: 'Format & Dates' },
              { step: 3, title: 'Tracks & Publish' }
            ].map((s) => (
              <button
                key={s.step}
                type="button"
                onClick={() => setActiveStep(s.step)}
                className={`
                  flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors
                  ${activeStep === s.step
                    ? 'bg-brand-50 text-brand-500 border border-brand-200'
                    : 'text-ink-muted hover:text-ink-primary'
                  }
                `}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                  activeStep === s.step ? 'bg-brand-500 text-white' : 'bg-surface-secondary text-ink-muted'
                }`}>
                  {s.step}
                </span>
                <span>{s.title}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Challenge Type & Essentials */}
            {activeStep === 1 && (
              <Card className="space-y-5">
                <h3 className="text-base font-bold text-ink-primary pb-2 border-b border-border-subtle">
                  Step 1: Challenge Type & Event Identity
                </h3>

                {/* Hackathon / Challenge Type Selector (A, B, C) */}
                <div className="space-y-2.5">
                  <label className="text-xs font-semibold text-ink-primary block">
                    Hackathon / Challenge Type *
                  </label>
                  <div className="grid grid-cols-1 gap-2.5">
                    {HACKATHON_TYPES.map((typeOption) => {
                      const Icon = TYPE_ICONS[typeOption.id] || Sparkles;
                      const selected = formData.hackathonType === typeOption.id;
                      return (
                        <button
                          key={typeOption.id}
                          type="button"
                          onClick={() => handleSelectType(typeOption.id)}
                          className={`p-3.5 rounded-xl border text-left transition-all flex items-start gap-3 ${
                            selected
                              ? 'bg-brand-50/70 border-brand-500 shadow-warm-sm'
                              : 'bg-surface-secondary/50 border-border-subtle hover:border-gray-300'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                              selected ? 'bg-brand-500 text-white' : 'bg-white text-brand-500 border border-border-subtle'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold px-1.5 py-0.5 rounded bg-white border border-border-subtle text-brand-500">
                                {typeOption.code}
                              </span>
                              <span className="text-sm font-bold text-ink-primary">
                                {typeOption.label}
                              </span>
                            </div>
                            <p className="text-xs text-ink-secondary leading-relaxed">
                              {typeOption.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Problem Statement input for Type B (required) and Type C (optional/helpful) */}
                {(formData.hackathonType === 'organizer_problem' || formData.hackathonType === 'solo') && (
                  <div className="p-4 rounded-xl bg-surface-warm border border-surface-warm-border space-y-3">
                    <Textarea
                      label={
                        formData.hackathonType === 'organizer_problem'
                          ? 'Organizer Problem Statement * (Required)'
                          : 'Solo Problem Prompt & Deliverables'
                      }
                      name="problemStatement"
                      value={formData.problemStatement}
                      onChange={handleChange}
                      placeholder={
                        formData.hackathonType === 'organizer_problem'
                          ? 'Describe the exact problem participants must solve, key constraints, target users, and what a successful submission should deliver...'
                          : 'Describe the individual problem(s) solo builders will solve and what they need to submit...'
                      }
                      rows={4}
                      required={formData.hackathonType === 'organizer_problem'}
                    />
                  </div>
                )}

                <Input
                  label="Hackathon Name *"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Weekend AI Sprint, Campus Web Jam"
                  required
                />

                <Input
                  label="Short One-Line Tagline *"
                  name="tagline"
                  value={formData.tagline}
                  onChange={handleChange}
                  placeholder="e.g. Build creative tools with AI and share them in 48 hours."
                  required
                />

                <Textarea
                  label="Full Description & Guidelines"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Explain what participants will build, who is welcome, and what to expect..."
                  rows={3}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Host / Community Name"
                    name="hostName"
                    value={formData.hostName}
                    onChange={handleChange}
                    placeholder="e.g. CS Club, AI Guild, Study Group"
                  />

                  <Select
                    label="Organizer Type"
                    name="hostType"
                    value={formData.hostType}
                    onChange={handleChange}
                    options={[
                      { value: 'University Club', label: 'University Student Club' },
                      { value: 'Friends / Study Group', label: 'Friends / Study Group' },
                      { value: 'Developer Community', label: 'Developer Community' },
                      { value: 'Company / Startup', label: 'Company / Startup' }
                    ]}
                  />
                </div>

                <Input
                  label="Tags / Categories (comma-separated)"
                  name="tagsInput"
                  value={formData.tagsInput}
                  onChange={handleChange}
                  placeholder="AI, Web, Mobile, Design, Beginner Friendly"
                />

                <div className="flex justify-end pt-2">
                  <Button type="button" variant="primary" onClick={() => setActiveStep(2)}>
                    Next: Format & Schedule →
                  </Button>
                </div>
              </Card>
            )}

            {/* Step 2: Format & Schedule */}
            {activeStep === 2 && (
              <Card className="space-y-5">
                <h3 className="text-base font-bold text-ink-primary pb-2 border-b border-border-subtle">
                  Step 2: Format, Location & Dates
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select
                    label="Event Format"
                    name="format"
                    value={formData.format}
                    onChange={handleChange}
                    options={[
                      { value: 'Virtual', label: '100% Online / Virtual' },
                      { value: 'Hybrid', label: 'Hybrid (In-Person + Online)' },
                      { value: 'In-Person', label: 'In-Person Venue' }
                    ]}
                  />

                  <Input
                    label="Location / Meeting Place"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Discord, Campus Library Room 204"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label="Registration Deadline"
                    name="registrationDeadline"
                    type="date"
                    value={formData.registrationDeadline}
                    onChange={handleChange}
                  />

                  <Input
                    label="Event Starts"
                    name="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={handleChange}
                  />

                  <Input
                    label="Submissions Due"
                    name="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={handleChange}
                  />
                </div>

                {formData.hackathonType === 'solo' ? (
                  <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-800">
                    <strong>Solo Mode Active:</strong> Because this hackathon uses Type C (Problems to Solve Solo), team size is set to <strong>1 participant per solution</strong>.
                  </div>
                ) : (
                  <Select
                    label="Maximum Team Size"
                    name="teamSizeMax"
                    value={formData.teamSizeMax}
                    onChange={handleChange}
                    options={[
                      { value: 1, label: 'Solo Builders Only (1 Person)' },
                      { value: 2, label: 'Duos (Up to 2 Members)' },
                      { value: 4, label: 'Standard Teams (Up to 4 Members)' },
                      { value: 6, label: 'Large Teams (Up to 6 Members)' }
                    ]}
                  />
                )}

                <div className="flex items-center justify-between pt-2">
                  <Button type="button" variant="ghost" onClick={() => setActiveStep(1)}>
                    ← Back
                  </Button>
                  <Button type="button" variant="primary" onClick={() => setActiveStep(3)}>
                    Next: Tracks & Submit →
                  </Button>
                </div>
              </Card>
            )}

            {/* Step 3: Tracks & Confirmation */}
            {activeStep === 3 && (
              <Card className="space-y-5">
                <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                  <h3 className="text-base font-bold text-ink-primary">
                    Step 3: Tracks & Finalize
                  </h3>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    icon={Plus}
                    onClick={handleAddTrack}
                  >
                    Add Track
                  </Button>
                </div>

                <div className="space-y-4 pt-1">
                  <span className="text-xs font-semibold text-ink-secondary block">
                    Competition Tracks / Focus Areas ({tracks.length})
                  </span>

                  {tracks.map((track, idx) => (
                    <div
                      key={track.id}
                      className="p-4 rounded-xl bg-surface-secondary border border-border-subtle space-y-3 relative"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-brand-500">
                          Track #{idx + 1}
                        </span>
                        {tracks.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveTrack(idx)}
                            className="text-ink-muted hover:text-red-500 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <Input
                        placeholder="Track Name (e.g. Best AI DevTool, Creative UI)"
                        value={track.name}
                        onChange={(e) => handleUpdateTrack(idx, 'name', e.target.value)}
                      />

                      <Input
                        placeholder="Short track description..."
                        value={track.description}
                        onChange={(e) => handleUpdateTrack(idx, 'description', e.target.value)}
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-border-subtle">
                  <Button type="button" variant="ghost" onClick={() => setActiveStep(2)}>
                    ← Back
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    loading={loading}
                    icon={Sparkles}
                  >
                    Publish Hackathon
                  </Button>
                </div>
              </Card>
            )}
          </form>
        </div>

        {/* Right 5 Columns: Live Card Preview */}
        <div className="lg:col-span-5 sticky top-24 space-y-4">
          <div className="flex items-center justify-between text-xs text-ink-secondary">
            <span className="flex items-center gap-1.5 font-semibold text-brand-500">
              <Eye className="w-4 h-4" />
              Live Participant Preview
            </span>
            <span className="text-[11px] text-ink-muted">Updates as you edit</span>
          </div>

          <div className="bg-white border border-border-subtle rounded-xl overflow-hidden shadow-card space-y-4">
            <div className="relative h-44 bg-surface-secondary">
              <img
                src={formData.banner}
                alt="Banner preview"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

              <div className="absolute top-3 left-3 flex items-center gap-2">
                <Badge variant={formData.startDate <= todayIso ? 'live' : 'upcoming'} size="sm">
                  {formData.startDate <= todayIso ? 'LIVE' : 'UPCOMING'}
                </Badge>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white/95 text-brand-500 shadow-sm">
                  {activeTypeMeta.code}. {activeTypeMeta.shortLabel}
                </span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-brand-500 text-white border border-white/60 flex items-center justify-center text-[10px] font-bold">
                    {getInitials(previewHostName)}
                  </div>
                  <span className="text-xs font-medium truncate max-w-[150px]">
                    {previewHostName}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded bg-white/90 text-ink-primary text-xs font-semibold">
                  {formData.format}
                </span>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <h3 className="text-base font-bold text-ink-primary line-clamp-1">
                {formData.title || 'Your Hackathon Title'}
              </h3>

              <p className="text-xs text-ink-secondary line-clamp-2">
                {formData.tagline || 'A collaborative hackathon where friends and developers build something great together.'}
              </p>

              {(formData.hackathonType === 'organizer_problem' || formData.hackathonType === 'solo') && formData.problemStatement && (
                <div className="p-2.5 rounded-lg bg-surface-warm border border-surface-warm-border text-[11px] text-ink-secondary line-clamp-3">
                  <span className="font-semibold text-brand-500">Problem Statement: </span>
                  {formData.problemStatement}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5 pt-1">
                {(formData.tagsInput || 'Web, AI, Community').split(',').map((tag, i) => (
                  <span
                    key={i}
                    className="text-[11px] px-2 py-0.5 rounded bg-surface-secondary text-ink-secondary border border-border-subtle"
                  >
                    {tag.trim()}
                  </span>
                ))}
              </div>

              <div className="pt-3 border-t border-border-subtle flex items-center justify-between text-xs text-ink-muted">
                <span>Location: {formData.location || 'Online'}</span>
                <span>
                  {formData.hackathonType === 'solo' ? 'Solo (1 builder)' : `Max: ${formData.teamSizeMax} per team`}
                </span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-warm border border-surface-warm-border text-xs text-ink-secondary space-y-1.5">
            <div className="flex items-center gap-1.5 text-brand-500 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              {activeTypeMeta.label}
            </div>
            <p className="text-ink-muted text-[11px] leading-relaxed">
              {activeTypeMeta.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
