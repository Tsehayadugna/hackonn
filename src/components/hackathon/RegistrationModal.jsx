import React, { useState, useEffect } from 'react';
import { useHackathon } from '../../context/HackathonContext';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Select } from '../common/Input';
import { Sparkles } from 'lucide-react';

export default function RegistrationModal({ isOpen, onClose, hackathon }) {
  const { registerForHackathon, user } = useHackathon();
  const [role, setRole] = useState('Builder');
  const [trackId, setTrackId] = useState(hackathon?.tracks?.[0]?.id || '');
  const [teamPreference, setTeamPreference] = useState('solo_looking');
  const [githubUrl, setGithubUrl] = useState(user.socials?.github || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTrackId(hackathon?.tracks?.[0]?.id || '');
  }, [hackathon?.id]);

  useEffect(() => {
    if (user.socials?.github) {
      setGithubUrl(user.socials.github);
    }
  }, [user.socials?.github]);

  if (!hackathon) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const ok = await registerForHackathon(hackathon.id, {
      role,
      trackId: trackId || null,
      teamPreference,
      githubUrl
    });

    setLoading(false);
    if (ok) onClose();
    else onClose();
  };

  const roleOptions = [
    { value: 'Builder', label: 'Builder / Developer (Writing code and building project)' },
    { value: 'Designer', label: 'Designer (UI/UX design and visuals)' },
    { value: 'Mentor', label: 'Mentor (Advising participants on ideas)' },
    { value: 'Observer', label: 'Observer (Learning and exploring projects)' }
  ];

  const trackOptions = (hackathon.tracks || []).map((t) => ({
    value: t.id,
    label: `${t.name}`
  }));

  const teamOptions = [
    { value: 'solo_looking', label: 'Looking for a team to join' },
    { value: 'have_squad', label: 'Already have a team with friends' },
    { value: 'strictly_solo', label: 'Building solo on my own' }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Join ${hackathon.title}`}
      subtitle="Complete your registration details to connect with other builders and start collaborating."
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-3.5 bg-surface-warm border border-surface-warm-border rounded-xl flex items-center justify-between">
          <div>
            <span className="text-xs text-ink-muted block">Format</span>
            <span className="text-sm font-semibold text-ink-primary">
              {hackathon.format} • {hackathon.location || 'Online'}
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs text-ink-muted block">Team Size</span>
            <span className="text-xs font-semibold text-brand-500">
              {hackathon.hackathonType === 'solo' || hackathon.teamSizeMax === 1
                ? 'Solo (1 participant)'
                : `Up to ${hackathon.teamSizeMax || 4} members`}
            </span>
          </div>
        </div>

        {hackathon.problemStatement && (hackathon.hackathonType === 'organizer_problem' || hackathon.hackathonType === 'solo') && (
          <div className="p-3 bg-surface-secondary border border-border-subtle rounded-lg text-xs text-ink-secondary space-y-1">
            <span className="font-bold text-brand-500 block">Assigned Problem Statement:</span>
            <p className="line-clamp-3 leading-relaxed">{hackathon.problemStatement}</p>
          </div>
        )}

        <Select
          label="Your Primary Role"
          options={roleOptions}
          value={role}
          onChange={(e) => setRole(e.target.value)}
        />

        {trackOptions.length > 0 && (
          <Select
            label="Interest Category / Track"
            options={trackOptions}
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
          />
        )}

        <Select
          label="Team Intent"
          options={teamOptions}
          value={teamPreference}
          onChange={(e) => setTeamPreference(e.target.value)}
        />

        <Input
          label="GitHub / Portfolio / Social Link (Optional)"
          value={githubUrl}
          onChange={(e) => setGithubUrl(e.target.value)}
          placeholder="https://github.com/username"
        />

        <div className="pt-2 text-[11px] text-ink-muted leading-relaxed">
          By joining, you agree to the HackOn Community Guidelines, fostering an inclusive, welcoming environment for everyone to build and learn together.
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-subtle">
          <Button variant="ghost" type="button" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={loading} icon={Sparkles}>
            Join Hackathon
          </Button>
        </div>
      </form>
    </Modal>
  );
}
