import React, { useState } from 'react';
import { useHackathon } from '../../context/HackathonContext';
import Modal from '../common/Modal';
import Button from '../common/Button';
import { Input, Textarea, Select } from '../common/Input';
import { Users } from 'lucide-react';

export default function TeamFinderModal({ isOpen, onClose, hackathon }) {
  const { createSquad } = useHackathon();
  const [squadName, setSquadName] = useState('');
  const [projectIdea, setProjectIdea] = useState('');
  const [maxMembers, setMaxMembers] = useState(4);
  const [seekingRole, setSeekingRole] = useState('Frontend Developer, UI Designer, Backend');
  const [loading, setLoading] = useState(false);

  if (!hackathon) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const ok = await createSquad(hackathon.id, {
      name: squadName,
      projectIdea,
      maxMembers: parseInt(maxMembers, 10),
      seekingRoles: seekingRole.split(',').map((r) => r.trim()).filter(Boolean)
    });

    setLoading(false);
    if (ok) {
      setSquadName('');
      setProjectIdea('');
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create a Team"
      subtitle={`Form your project team for ${hackathon.title}. Once created, you can invite friends or let other participants request to join.`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Team Name"
          value={squadName}
          onChange={(e) => setSquadName(e.target.value)}
          placeholder="e.g. Creative Builders, Project Orion"
          required
        />

        <Textarea
          label="Project Idea or Direction"
          value={projectIdea}
          onChange={(e) => setProjectIdea(e.target.value)}
          placeholder="What do you plan to create or explore together?"
          rows={3}
          required
        />

        <Input
          label="Skills / Teammates You're Looking For (comma separated)"
          value={seekingRole}
          onChange={(e) => setSeekingRole(e.target.value)}
          placeholder="e.g. React Developer, UI Designer, AI Engineer"
          required
        />

        <Select
          label="Team Capacity"
          options={[
            { value: 2, label: '2 Members (Duo)' },
            { value: 3, label: '3 Members' },
            { value: 4, label: '4 Members (Standard)' },
            { value: 6, label: '6 Members' }
          ]}
          value={maxMembers}
          onChange={(e) => setMaxMembers(e.target.value)}
        />

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border-subtle">
          <Button variant="ghost" type="button" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" loading={loading} icon={Users}>
            Create Team
          </Button>
        </div>
      </form>
    </Modal>
  );
}
