import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useHackathon } from '../../context/HackathonContext';
import { 
  Users, 
  Bookmark, 
  ArrowRight, 
  CheckCircle2, 
  ShieldCheck 
} from 'lucide-react';
import Badge from '../common/Badge';
import Button from '../common/Button';
import RegistrationModal from './RegistrationModal';
import { getTimeRemaining, getInitials } from '../../utils/helpers';
import { getHackathonTypeMeta } from '../../utils/hackathonTypes';

export default function HackathonCard({ hackathon, viewMode = 'grid' }) {
  const { user, bookmarkedIds, toggleBookmark } = useHackathon();
  const [registerModalOpen, setRegisterModalOpen] = useState(false);

  const isRegistered = user.registeredHackathons.includes(hackathon.id);
  const isBookmarked = bookmarkedIds.includes(hackathon.id);
  const timeRemaining = getTimeRemaining(hackathon.registrationDeadline || hackathon.endDate);
  const typeMeta = getHackathonTypeMeta(hackathon.hackathonType);
  const isSolo = hackathon.hackathonType === 'solo' || hackathon.teamSizeMax === 1;

  const statusVariant = 
    hackathon.status === 'live' ? 'live' : 
    hackathon.status === 'upcoming' ? 'upcoming' : 'past';

  if (viewMode === 'list') {
    return (
      <>
        <div className="group bg-white border border-border-subtle hover:border-brand-300 rounded-xl p-4 sm:p-5 transition-all duration-200 hover:shadow-card-hover flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4 w-full md:w-auto">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden shrink-0 border border-border-subtle bg-surface-secondary relative">
              <img
                src={hackathon.banner}
                alt={hackathon.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={statusVariant} size="sm">
                  {hackathon.status.toUpperCase()}
                </Badge>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${typeMeta.badgeClass}`}>
                  {typeMeta.code}. {typeMeta.shortLabel}
                </span>
                <span className="text-xs text-ink-muted">•</span>
                <span className="text-xs text-ink-secondary font-medium">{hackathon.format}</span>
                {hackathon.organizer?.verified && (
                  <span className="text-[11px] text-ink-muted hidden sm:inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-brand-500" /> Community Host
                  </span>
                )}
              </div>

              <Link to={`/hackathons/${hackathon.id}`}>
                <h3 className="text-base font-semibold text-ink-primary group-hover:text-brand-500 transition-colors truncate">
                  {hackathon.title}
                </h3>
              </Link>

              <p className="text-xs text-ink-secondary line-clamp-1 max-w-xl">
                {hackathon.tagline}
              </p>

              <div className="flex items-center gap-3 pt-1 text-xs text-ink-muted">
                <span className="flex items-center gap-1 text-ink-secondary">
                  <Users className="w-3.5 h-3.5 text-ink-muted" />
                  {hackathon.participantsCount?.toLocaleString() || 0} participants
                </span>
                <span>•</span>
                <span className="text-ink-secondary">
                  {isSolo ? 'Solo (1 builder)' : `Max ${hackathon.teamSizeMax || 4} per team`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto justify-end pt-2 md:pt-0 border-t md:border-t-0 border-border-subtle">
            <button
              onClick={() => toggleBookmark(hackathon.id)}
              className={`p-2 rounded-lg border transition-colors ${
                isBookmarked
                  ? 'bg-brand-50 border-brand-200 text-brand-500'
                  : 'bg-surface-secondary border-border-subtle text-ink-muted hover:text-ink-primary'
              }`}
              title="Save to bookmarks"
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>

            {isRegistered ? (
              <Link to={`/hackathons/${hackathon.id}`}>
                <Button size="sm" variant="secondary" icon={CheckCircle2}>
                  Joined
                </Button>
              </Link>
            ) : (
              <Button
                size="sm"
                variant="primary"
                onClick={() => setRegisterModalOpen(true)}
              >
                Join Event
              </Button>
            )}

            <Link to={`/hackathons/${hackathon.id}`}>
              <Button size="sm" variant="ghost" icon={ArrowRight} iconPosition="right">
                Details
              </Button>
            </Link>
          </div>
        </div>

        <RegistrationModal
          isOpen={registerModalOpen}
          onClose={() => setRegisterModalOpen(false)}
          hackathon={hackathon}
        />
      </>
    );
  }

  // Default Grid View
  return (
    <>
      <div className="group bg-white border border-border-subtle hover:border-brand-300 rounded-xl overflow-hidden transition-all duration-200 hover:shadow-card-hover flex flex-col justify-between">
        
        {/* Banner with Status & Bookmark Overlay */}
        <div className="relative h-44 overflow-hidden bg-surface-secondary">
          <img
            src={hackathon.banner}
            alt={hackathon.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

          {/* Top badges bar */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between">
            <Badge variant={statusVariant} size="sm">
              {hackathon.status === 'live' ? 'LIVE NOW' : hackathon.status.toUpperCase()}
            </Badge>

            <button
              onClick={(e) => {
                e.preventDefault();
                toggleBookmark(hackathon.id);
              }}
              className={`p-1.5 rounded-lg backdrop-blur-md transition-colors ${
                isBookmarked
                  ? 'bg-white text-brand-500 shadow-sm'
                  : 'bg-black/30 text-white hover:bg-black/50'
              }`}
              title="Bookmark hackathon"
            >
              <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Bottom Banner Details */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
            <div className="flex items-center gap-2">
              {hackathon.organizer?.avatar ? (
                <img
                  src={hackathon.organizer.avatar}
                  alt={hackathon.organizer?.name || 'Organizer'}
                  className="w-6 h-6 rounded-full object-cover border border-white/60"
                />
              ) : (
                <div className="w-6 h-6 rounded-full bg-brand-500 text-white border border-white/60 flex items-center justify-center text-[10px] font-bold">
                  {getInitials(hackathon.organizer?.name || 'C')}
                </div>
              )}
              <span className="text-xs font-medium truncate max-w-[150px]">
                {hackathon.organizer?.name || 'Community'}
              </span>
            </div>

            <span className="px-2 py-0.5 rounded bg-white/90 text-ink-primary text-xs font-semibold">
              {hackathon.format}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <Link to={`/hackathons/${hackathon.id}`}>
              <h3 className="text-base font-semibold text-ink-primary group-hover:text-brand-500 transition-colors line-clamp-1">
                {hackathon.title}
              </h3>
            </Link>

            <p className="text-xs text-ink-secondary line-clamp-2 leading-relaxed">
              {hackathon.tagline}
            </p>

            <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${typeMeta.badgeClass}`}>
                {typeMeta.code}. {typeMeta.label}
              </span>
            </div>

            {hackathon.problemStatement && (hackathon.hackathonType === 'organizer_problem' || hackathon.hackathonType === 'solo') && (
              <div className="p-2 rounded-lg bg-surface-warm border border-surface-warm-border text-[11px] text-ink-secondary line-clamp-2">
                <span className="font-semibold text-brand-500">Problem: </span>
                {hackathon.problemStatement}
              </div>
            )}

            {/* Tags */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(hackathon.tags || []).slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-surface-secondary text-ink-secondary border border-border-subtle"
                >
                  {tag}
                </span>
              ))}
              {(hackathon.tags || []).length > 3 && (
                <span className="text-[11px] px-1.5 py-0.5 text-ink-muted">
                  +{(hackathon.tags || []).length - 3}
                </span>
              )}
            </div>
          </div>

          {/* Stats Bar & Action */}
          <div className="pt-3 border-t border-border-subtle space-y-3">
            <div className="flex items-center justify-between text-xs text-ink-muted">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-ink-muted" />
                <span>{hackathon.participantsCount?.toLocaleString() || 0} participants</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-ink-muted font-medium">
                <span>{isSolo ? 'Solo (1 builder)' : `Max ${hackathon.teamSizeMax || 4} / team`}</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isRegistered ? (
                <Link to={`/hackathons/${hackathon.id}`} className="flex-1">
                  <Button size="sm" variant="secondary" className="w-full" icon={CheckCircle2}>
                    Joined
                  </Button>
                </Link>
              ) : (
                <Button
                  size="sm"
                  variant="primary"
                  className="flex-1"
                  onClick={() => setRegisterModalOpen(true)}
                >
                  Join Hackathon
                </Button>
              )}

              <Link to={`/hackathons/${hackathon.id}`}>
                <Button size="sm" variant="ghost" className="px-2.5">
                  <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-brand-500" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <RegistrationModal
        isOpen={registerModalOpen}
        onClose={() => setRegisterModalOpen(false)}
        hackathon={hackathon}
      />
    </>
  );
}
