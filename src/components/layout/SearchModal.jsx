import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useHackathon } from '../../context/HackathonContext';
import { Search, Trophy, Code2, ArrowRight, X } from 'lucide-react';
import Badge from '../common/Badge';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const { hackathons, challenges } = useHackathon();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) setQuery('');
  }, [isOpen]);

  if (!isOpen) return null;

  const filteredHackathons = query.trim()
    ? hackathons.filter(
        (h) =>
          h.title.toLowerCase().includes(query.toLowerCase()) ||
          h.tags?.some((t) => t.toLowerCase().includes(query.toLowerCase())) ||
          h.organizer?.name?.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 4)
    : hackathons.slice(0, 3);

  const filteredChallenges = query.trim()
    ? challenges.filter(
        (c) =>
          c.title.toLowerCase().includes(query.toLowerCase()) ||
          c.category?.toLowerCase().includes(query.toLowerCase()) ||
          c.tags?.some((t) => t.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 4)
    : challenges.slice(0, 3);

  const handleSelectHackathon = (id) => {
    navigate(`/hackathons/${id}`);
    onClose();
  };

  const handleSelectChallenge = (id) => {
    navigate(`/solo-arena?challenge=${id}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative w-full max-w-2xl bg-white border border-border-subtle rounded-2xl shadow-warm-lg overflow-hidden z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3.5 border-b border-border-subtle">
          <Search className="w-5 h-5 text-brand-500 mr-3" />
          <input
            autoFocus
            type="text"
            placeholder="Search hackathons, solo challenges, tags..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-ink-primary placeholder-ink-muted focus:outline-none"
          />
          <button onClick={onClose} className="p-1 rounded text-ink-muted hover:text-ink-primary">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 max-h-[60vh] overflow-y-auto space-y-6">
          {filteredHackathons.length === 0 && filteredChallenges.length === 0 ? (
            <div className="py-8 text-center text-xs text-ink-muted">
              No hackathons or challenges found matching "{query}".
            </div>
          ) : null}

          {/* Hackathons Section */}
          {filteredHackathons.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted uppercase tracking-wider mb-2.5 px-2">
                <span className="flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5 text-brand-500" />
                  Hackathons
                </span>
                <span>{filteredHackathons.length} Results</span>
              </div>
              <div className="space-y-1">
                {filteredHackathons.map((h) => (
                  <div
                    key={h.id}
                    onClick={() => handleSelectHackathon(h.id)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-secondary cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0">
                        <Trophy className="w-4 h-4 text-brand-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-ink-primary group-hover:text-brand-500 transition-colors">
                          {h.title}
                        </h4>
                        <p className="text-xs text-ink-muted">{h.organizer?.name} • {h.format}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={h.status === 'live' ? 'live' : 'default'} size="sm">
                        {h.status.toUpperCase()}
                      </Badge>
                      <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Solo Challenges Section */}
          {filteredChallenges.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-ink-muted uppercase tracking-wider mb-2.5 px-2">
                <span className="flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-brand-500" />
                  Solo AI Projects
                </span>
                <span>{filteredChallenges.length} Results</span>
              </div>
              <div className="space-y-1">
                {filteredChallenges.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => handleSelectChallenge(c.id)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-secondary cursor-pointer transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0">
                        <Code2 className="w-4 h-4 text-brand-500" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-ink-primary group-hover:text-brand-500 transition-colors">
                          {c.title}
                        </h4>
                        <p className="text-xs text-ink-muted">{c.category} • +{c.xpReward} XP</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-ink-muted">{c.difficulty}</span>
                      <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-brand-500 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="px-4 py-3 bg-surface-secondary border-t border-border-subtle text-xs text-ink-muted flex items-center justify-between">
          <span>Navigate with mouse or tap <kbd className="px-1.5 py-0.5 bg-white border border-border-subtle rounded text-ink-secondary">Esc</kbd> to close</span>
          <span className="text-brand-500 font-semibold">HackOn Quick Search</span>
        </div>
      </div>
    </div>
  );
}
