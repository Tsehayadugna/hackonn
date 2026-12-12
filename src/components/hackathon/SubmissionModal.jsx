import React, { useState, useEffect } from 'react';
import { useHackathon } from '../../context/HackathonContext';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Textarea, Select } from '../common/Input';
import { Rocket } from 'lucide-react';

export default function SubmissionModal({ isOpen, onClose, hackathon }) {
  const { submitProject } = useHackathon();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [trackId, setTrackId] = useState(hackathon?.tracks?.[0]?.id || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTrackId(hackathon?.tracks?.[0]?.id || '');
  }, [hackathon?.id]);

  if (!hackathon) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const res = await submitProject(hackathon.id, {
      title,
      description,
      repoUrl,
      liveDemoUrl,
      trackId: trackId || undefined
    });

    setLoading(false);
    if (res?.success) {
      setTitle('');
      setDescription('');
      setRepoUrl('');
      setLiveDemoUrl('');
      onClose();
    } else if (res?.requiresAuth) {
      onClose();
    }
  };

  const trackOptions = (hackathon.tracks || []).map((t) => ({
    value: t.id,
    label: t.name
  }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Hackathon Project"
      subtitle={
        hackathon.hackathonType === 'organizer_problem' || hackathon.hackathonType === 'solo'
          ? `Submit your solution to ${hackathon.title}'s problem statement.`
          : `Submit your original solution for ${hackathon.title}. Include your GitHub repository and live demo URL.`
      }
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Project Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. EcoRoute Planner"
          required
        />

        <Textarea
          label="Project Summary / Pitch"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What does your project do and what technologies did you use?"
          rows={3}
          required
        />

        <Input
          label="GitHub Repository URL"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/your-username/your-repo"
          required
        />

        <Input
          label="Live Demo Link (Optional)"
          value={liveDemoUrl}
          onChange={(e) => setLiveDemoUrl(e.target.value)}
          placeholder="https://your-demo.vercel.app"
        />

        {trackOptions.length > 0 && (
          <Select
            label="Submission Track"
            options={trackOptions}
            value={trackId}
            onChange={(e) => setTrackId(e.target.value)}
          />
        )}

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-subtle">
          <Button variant="ghost" type="button" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={loading} icon={Rocket}>
            Submit Project
          </Button>
        </div>
      </form>
    </Modal>
  );
}
