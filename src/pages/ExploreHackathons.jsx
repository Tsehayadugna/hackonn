import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useHackathon } from '../context/HackathonContext';
import { 
  Search, 
  LayoutGrid, 
  List, 
  Trophy, 
  RotateCcw,
  Plus
} from 'lucide-react';
import HackathonCard from '../components/hackathon/HackathonCard';
import Button from '../components/common/Button';
import { HACKATHON_TYPES } from '../utils/hackathonTypes';

export default function ExploreHackathons() {
  const { hackathons, loading } = useHackathon();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all'); // 'all' | 'live' | 'upcoming' | 'past'
  const [selectedType, setSelectedType] = useState('all'); // 'all' | 'bring_your_own' | 'organizer_problem' | 'solo'
  const [selectedTag, setSelectedTag] = useState('all');
  const [selectedFormat, setSelectedFormat] = useState('all');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');

  // Filtering and sorting
  const filteredHackathons = useMemo(() => {
    return hackathons.filter((h) => {
      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = h.title?.toLowerCase().includes(query);
        const matchTag = h.tags?.some((t) => t.toLowerCase().includes(query));
        const matchOrg = h.organizer?.name?.toLowerCase().includes(query);
        const matchDesc = h.description?.toLowerCase().includes(query);
        const matchProblem = h.problemStatement?.toLowerCase().includes(query);
        if (!matchTitle && !matchTag && !matchOrg && !matchDesc && !matchProblem) return false;
      }

      // Status filter
      if (selectedStatus !== 'all' && h.status !== selectedStatus) {
        return false;
      }

      // Hackathon / Challenge Type filter
      if (selectedType !== 'all' && (h.hackathonType || 'bring_your_own') !== selectedType) {
        return false;
      }

      // Tag / Domain filter
      if (selectedTag !== 'all' && !h.tags?.includes(selectedTag)) {
        return false;
      }

      // Format filter
      if (selectedFormat !== 'all' && h.format !== selectedFormat) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'participants') {
        return (b.participantsCount || 0) - (a.participantsCount || 0);
      }
      if (sortBy === 'ending_soon') {
        return new Date(a.endDate || 0) - new Date(b.endDate || 0);
      }
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return 0;
    });
  }, [hackathons, searchQuery, selectedStatus, selectedType, selectedTag, selectedFormat, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedStatus('all');
    setSelectedType('all');
    setSelectedTag('all');
    setSelectedFormat('all');
    setSortBy('featured');
  };

  const statusTabs = [
    { id: 'all', label: 'All Hackathons', count: hackathons.length },
    { id: 'live', label: 'Happening Now', count: hackathons.filter(h => h.status === 'live').length },
    { id: 'upcoming', label: 'Upcoming', count: hackathons.filter(h => h.status === 'upcoming').length },
    { id: 'past', label: 'Past Events', count: hackathons.filter(h => h.status === 'past').length }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-500">
            <Trophy className="w-4 h-4 text-brand-500" />
            <span>Community Competitions</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink-primary">
            Explore Hackathons
          </h1>
          <p className="text-sm text-ink-secondary max-w-2xl">
            Find and join hackathons organized by university clubs, friends, and developer communities.
          </p>
        </div>

        <Link to="/create-hackathon">
          <Button size="md" variant="primary" icon={Plus}>
            Create a Hackathon
          </Button>
        </Link>
      </div>

      {/* Main Search & Control Bar */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by keywords, tags (e.g. AI, Web, Mobile), or host..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-border-subtle rounded-xl pl-10 pr-4 py-2.5 text-sm text-ink-primary placeholder-ink-muted focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-colors shadow-card"
            />
          </div>

          {/* Sort Selector */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-48">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full bg-white border border-border-subtle rounded-xl px-3 py-2.5 text-xs text-ink-primary focus:outline-none focus:border-brand-500 shadow-card"
              >
                <option value="featured">Featured First</option>
                <option value="participants">Most Participants</option>
                <option value="ending_soon">Ending Soonest</option>
              </select>
            </div>

            {/* View Mode Switcher */}
            <div className="hidden sm:flex items-center bg-white border border-border-subtle rounded-xl p-1 gap-1 shadow-card">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-brand-50 text-brand-500'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
                title="Grid layout"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-brand-50 text-brand-500'
                    : 'text-ink-muted hover:text-ink-primary'
                }`}
                title="List layout"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-b border-border-subtle pb-3">
          {statusTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedStatus(tab.id)}
              className={`
                px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 flex items-center gap-1.5
                ${selectedStatus === tab.id
                  ? 'bg-brand-500 text-white font-semibold shadow-warm-sm'
                  : 'bg-white border border-border-subtle text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary'
                }
              `}
            >
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${selectedStatus === tab.id ? 'bg-white/20 text-white' : 'bg-surface-secondary text-ink-muted'}`}>
                {tab.count}
              </span>
            </button>
          ))}

          {/* Quick Tag Pills */}
          <div className="hidden lg:flex items-center gap-1.5 ml-auto overflow-x-auto">
            <span className="text-[11px] text-ink-muted mr-1">Category:</span>
            {['all', 'AI & ML', 'Web Development', 'Mobile Apps', 'Design & UX', 'Open Source'].map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag === selectedTag ? 'all' : tag)}
                className={`
                  text-[11px] px-2.5 py-1 rounded-md transition-colors
                  ${selectedTag === tag
                    ? 'bg-brand-50 text-brand-500 border border-brand-200 font-semibold'
                    : 'text-ink-muted hover:text-ink-secondary hover:bg-surface-secondary'
                  }
                `}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Hackathon / Challenge Type Filter Bar (A, B, C) */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted mr-1">
            Challenge Type:
          </span>
          <button
            onClick={() => setSelectedType('all')}
            className={`text-xs px-3 py-1 rounded-lg border transition-colors ${
              selectedType === 'all'
                ? 'bg-brand-50 text-brand-500 border-brand-300 font-semibold'
                : 'bg-white text-ink-secondary border-border-subtle hover:bg-surface-secondary'
            }`}
          >
            All Types
          </button>
          {HACKATHON_TYPES.map((typeOption) => (
            <button
              key={typeOption.id}
              onClick={() => setSelectedType(typeOption.id)}
              className={`text-xs px-3 py-1 rounded-lg border transition-colors ${
                selectedType === typeOption.id
                  ? 'bg-brand-50 text-brand-500 border-brand-300 font-semibold'
                  : 'bg-white text-ink-secondary border-border-subtle hover:bg-surface-secondary'
              }`}
            >
              {typeOption.code}. {typeOption.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Header / Active Filters Summary */}
      <div className="flex items-center justify-between text-xs text-ink-secondary">
        <div>
          Showing <span className="font-semibold text-ink-primary">{filteredHackathons.length}</span> hackathons
          {(selectedStatus !== 'all' || selectedType !== 'all' || selectedTag !== 'all' || searchQuery) && (
            <span className="text-brand-500 ml-2 font-medium">with active filters</span>
          )}
        </div>

        {(selectedStatus !== 'all' || selectedType !== 'all' || selectedTag !== 'all' || searchQuery) && (
          <button
            onClick={resetFilters}
            className="flex items-center gap-1 text-ink-secondary hover:text-brand-500 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset filters</span>
          </button>
        )}
      </div>

      {/* Competitions Grid / List */}
      {loading && hackathons.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-border-subtle rounded-xl h-80 animate-pulse" />
          ))}
        </div>
      ) : filteredHackathons.length === 0 ? (
        <div className="py-16 px-4 text-center rounded-2xl bg-white border border-border-subtle space-y-4 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center mx-auto">
            <Trophy className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-ink-primary">
            {hackathons.length === 0 ? "No hackathons published yet" : "No hackathons match your filters"}
          </h3>
          <p className="text-xs sm:text-sm text-ink-secondary max-w-sm mx-auto">
            {hackathons.length === 0
              ? "Be the first to launch an on-demand hackathon for your classmates, friends, or community."
              : "Try adjusting your search terms or resetting filters to view all events."}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link to="/create-hackathon">
              <Button size="sm" variant="primary" icon={Plus}>
                Create a Hackathon
              </Button>
            </Link>
            {hackathons.length > 0 && (
              <Button size="sm" variant="outline" onClick={resetFilters} icon={RotateCcw}>
                Reset All Filters
              </Button>
            )}
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHackathons.map((hackathon) => (
            <HackathonCard key={hackathon.id} hackathon={hackathon} viewMode="grid" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHackathons.map((hackathon) => (
            <HackathonCard key={hackathon.id} hackathon={hackathon} viewMode="list" />
          ))}
        </div>
      )}

    </div>
  );
}
