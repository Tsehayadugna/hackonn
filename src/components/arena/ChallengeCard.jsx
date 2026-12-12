import React from 'react';
import { useHackathon } from '../../context/HackathonContext';
import { Clock, CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { getDifficultyColor } from '../../utils/helpers';

export default function ChallengeCard({ challenge, isSelected, onSelect }) {
  const { user } = useHackathon();
  const isSolved = user.solvedChallengeIds.includes(challenge.id);

  return (
    <div
      onClick={() => onSelect(challenge.id)}
      className={`
        p-4 rounded-xl border transition-all duration-200 cursor-pointer relative
        ${isSelected
          ? 'bg-brand-50/60 border-brand-500 shadow-warm-sm'
          : 'bg-white border-border-subtle hover:border-gray-300 hover:bg-surface-secondary'
        }
      `}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${getDifficultyColor(challenge.difficulty)}`}>
              {challenge.difficulty}
            </span>
            <span className="text-xs text-ink-muted font-mono">+{challenge.xpReward} XP</span>
            {isSolved && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" /> Built
              </span>
            )}
          </div>

          <h4 className={`text-sm font-semibold truncate ${isSelected ? 'text-brand-500' : 'text-ink-primary'}`}>
            {challenge.title}
          </h4>

          <p className="text-xs text-ink-muted truncate flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-brand-400 shrink-0" />
            <span>{challenge.category}</span>
          </p>
        </div>

        <ChevronRight className={`w-4 h-4 shrink-0 mt-2 transition-transform ${isSelected ? 'text-brand-500 translate-x-1' : 'text-ink-muted'}`} />
      </div>

      <div className="flex items-center justify-between text-[11px] text-ink-muted pt-3 mt-3 border-t border-border-subtle">
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-ink-muted" />
          <span>{challenge.timeLimitMinutes} min build</span>
        </div>
        <span>{challenge.solvedCount || 0} completed</span>
      </div>
    </div>
  );
}
