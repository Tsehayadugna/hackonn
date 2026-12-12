import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useHackathon } from '../../context/HackathonContext';
import {
  Search,
  Bell,
  Plus,
  Menu,
  X,
  LayoutDashboard,
  User,
  ChevronDown,
  LogOut,
  LogIn
} from 'lucide-react';
import Button from '../common/Button';
import SearchModal from './SearchModal';
import AuthModal from '../common/AuthModal';
import { getInitials } from '../../utils/helpers';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout, authModalOpen, openAuthModal, closeAuthModal } = useHackathon();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Explore', path: '/hackathons' },
    { name: 'How It Works', path: '/#how-it-works' },
    { name: 'Challenges', path: '/solo-arena' }
  ];

  const notifications = (user.recentActivity || []).map((act) => ({
    id: act.id,
    text: act.title,
    time: act.time
  }));

  const handleNavClick = (path) => {
    if (path.startsWith('/#')) {
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          const el = document.getElementById(path.replace('/#', ''));
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      } else {
        const el = document.getElementById(path.replace('/#', ''));
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const renderAvatar = (sizeClass = 'w-7 h-7', textClass = 'text-xs') => {
    if (user.avatar) {
      return (
        <img
          src={user.avatar}
          alt={user.name}
          className={`${sizeClass} rounded-full object-cover border border-border-subtle`}
        />
      );
    }
    return (
      <div
        className={`${sizeClass} rounded-full bg-brand-50 text-brand-500 border border-brand-200 flex items-center justify-center font-bold ${textClass}`}
      >
        {getInitials(user.name)}
      </div>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center text-white shadow-warm-sm group-hover:bg-brand-600 transition-colors">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                </svg>
              </div>
              <div className="flex items-baseline">
                <span className="text-xl font-bold tracking-tight text-ink-primary">Hack</span>
                <span className="text-xl font-extrabold tracking-tight text-brand-500">On</span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isAnchor = link.path.startsWith('/#');
                const isActive = !isAnchor && location.pathname === link.path;

                if (isAnchor) {
                  return (
                    <button
                      key={link.path}
                      onClick={() => handleNavClick(link.path)}
                      className="px-3 py-1.5 text-sm font-medium rounded-lg text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary transition-colors"
                    >
                      {link.name}
                    </button>
                  );
                }

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`
                      px-3 py-1.5 text-sm font-medium rounded-lg transition-colors
                      ${isActive
                        ? 'text-brand-500 bg-brand-50 font-semibold'
                        : 'text-ink-secondary hover:text-ink-primary hover:bg-surface-secondary'
                      }
                    `}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right Action Items */}
          <div className="flex items-center gap-3">
            {/* Search Trigger */}
            <button
              onClick={() => setSearchModalOpen(true)}
              className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-surface-secondary hover:bg-surface-tertiary border border-border-subtle rounded-lg text-xs text-ink-muted transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-ink-muted" />
              <span>Search platform...</span>
              <kbd className="text-[10px] bg-white border border-border-subtle px-1.5 py-0.5 rounded text-ink-muted font-mono">
                ⌘K
              </kbd>
            </button>

            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  className="relative p-2 rounded-lg hover:bg-surface-secondary text-ink-muted hover:text-ink-primary transition-colors"
                  aria-label="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500" />
                  )}
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border border-border-subtle rounded-xl shadow-warm-lg p-2 z-50">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-border-subtle text-xs font-semibold text-ink-secondary">
                      <span>Notifications</span>
                      <span className="text-[11px] text-brand-500">{notifications.length} recent</span>
                    </div>
                    {notifications.length > 0 ? (
                      <div className="divide-y divide-border-light py-1">
                        {notifications.map((n) => (
                          <div key={n.id} className="p-2.5 hover:bg-surface-secondary rounded-lg text-xs transition-colors">
                            <p className="text-xs text-ink-primary font-medium">{n.text}</p>
                            <span className="text-[10px] text-ink-muted mt-1 block">{n.time}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-6 text-center text-xs text-ink-muted">
                        No notifications yet
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {!isAuthenticated ? (
              <>
                <Button size="sm" variant="ghost" onClick={openAuthModal} className="hidden sm:inline-flex">
                  Sign In
                </Button>

                <Link to="/create-hackathon" className="hidden sm:inline-block">
                  <Button size="sm" variant="primary" icon={Plus}>
                    Get Started
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/create-hackathon" className="hidden sm:inline-block">
                  <Button size="sm" variant="primary" icon={Plus}>
                    Create Hackathon
                  </Button>
                </Link>

                {/* User Profile Pill / Menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1 pl-1.5 rounded-full hover:bg-surface-secondary border border-border-subtle transition-colors"
                  >
                    <div className="relative">
                      {renderAvatar('w-7 h-7', 'text-xs')}
                      <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
                    </div>
                    <span className="hidden lg:inline text-xs font-medium text-ink-primary pr-1">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-ink-muted hidden lg:inline mr-1" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white border border-border-subtle rounded-xl shadow-warm-lg p-3 z-50">
                      <div className="flex items-center gap-3 pb-3 border-b border-border-subtle">
                        {renderAvatar('w-10 h-10', 'text-sm')}
                        <div className="min-w-0">
                          <h4 className="text-sm font-semibold text-ink-primary truncate">{user.name}</h4>
                          <p className="text-xs text-ink-muted truncate">@{user.handle}</p>
                        </div>
                      </div>

                      <div className="py-2.5 space-y-1.5 text-xs text-ink-secondary">
                        <div className="flex justify-between px-2 py-1 bg-surface-secondary rounded-md">
                          <span className="text-ink-muted">Skill Rating</span>
                          <span className="font-mono text-brand-500 font-bold">{user.rating} ELO</span>
                        </div>
                        <div className="flex justify-between px-2 py-1 bg-surface-secondary rounded-md">
                          <span className="text-ink-muted">Active Hackathons</span>
                          <span className="font-mono text-ink-primary font-bold">{user.registeredHackathons.length}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-border-subtle space-y-1">
                        <Link
                          to="/dashboard"
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-brand-500 hover:bg-brand-50 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          <span>Dashboard</span>
                        </Link>
                        <Link
                          to="/profile"
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-brand-500 hover:bg-brand-50 transition-colors"
                        >
                          <User className="w-4 h-4" />
                          <span>Profile & Settings</span>
                        </Link>
                        <button
                          onClick={() => {
                            logout();
                            setUserMenuOpen(false);
                          }}
                          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink-secondary hover:text-red-600 hover:bg-red-50 transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Mobile Hamburger Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-surface-secondary text-ink-muted hover:text-ink-primary"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border-subtle bg-white px-4 pt-3 pb-6 space-y-3">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setSearchModalOpen(true);
              }}
              className="w-full flex items-center justify-between px-3 py-2 bg-surface-secondary border border-border-subtle rounded-lg text-xs text-ink-muted mb-2"
            >
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4" />
                <span>Search hackathons & AI challenges...</span>
              </div>
              <kbd className="bg-white border border-border-subtle px-1.5 py-0.5 rounded text-[10px]">⌘K</kbd>
            </button>

            <nav className="space-y-1">
              {navLinks.map((link) => {
                const isAnchor = link.path.startsWith('/#');
                const isActive = !isAnchor && location.pathname === link.path;

                if (isAnchor) {
                  return (
                    <button
                      key={link.path}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleNavClick(link.path);
                      }}
                      className="w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium text-ink-secondary hover:bg-surface-secondary"
                    >
                      {link.name}
                    </button>
                  );
                }

                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`
                      flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium
                      ${isActive ? 'bg-brand-50 text-brand-500 font-semibold' : 'text-ink-secondary hover:bg-surface-secondary'}
                    `}
                  >
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-2 border-t border-border-subtle space-y-2">
              <Link to="/create-hackathon" className="w-full block">
                <Button size="md" variant="primary" icon={Plus} className="w-full">
                  Create a Hackathon
                </Button>
              </Link>
              {isAuthenticated ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/dashboard" className="block">
                    <Button size="md" variant="outline" className="w-full">
                      Dashboard
                    </Button>
                  </Link>
                  <Button
                    size="md"
                    variant="ghost"
                    icon={LogOut}
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full"
                  >
                    Sign Out
                  </Button>
                </div>
              ) : (
                <Button
                  size="md"
                  variant="outline"
                  icon={LogIn}
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal();
                  }}
                >
                  Sign In
                </Button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Global Search Dialog */}
      <SearchModal isOpen={searchModalOpen} onClose={() => setSearchModalOpen(false)} />

      {/* Global Auth (Sign In / Register) Dialog */}
      <AuthModal isOpen={authModalOpen} onClose={closeAuthModal} />
    </>
  );
}
