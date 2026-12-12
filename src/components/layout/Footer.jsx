import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { GithubIcon, TwitterIcon, DiscordIcon } from '../common/SocialIcons';

export default function Footer() {
  return (
    <footer className="w-full bg-surface-secondary border-t border-border-subtle pt-16 pb-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 pb-12 border-b border-border-subtle">
          
          {/* Brand & mission */}
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white shadow-warm-sm">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon>
                </svg>
              </div>
              <div className="flex items-baseline">
                <span className="text-lg font-bold text-ink-primary">Hack</span>
                <span className="text-lg font-extrabold text-brand-500">On</span>
              </div>
            </Link>
            
            <p className="text-sm text-ink-secondary max-w-sm leading-relaxed">
              Run a hackathon anytime. With anyone. Create spontaneous, community-driven hackathons with friends, classmates, or developers worldwide.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white border border-border-subtle text-xs text-ink-secondary">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Platform Operational</span>
              </div>
              <span className="text-xs text-ink-muted">Build Together Anytime</span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-primary">Platform</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link to="/hackathons" className="hover:text-brand-500 transition-colors">Explore Hackathons</Link>
              </li>
              <li>
                <Link to="/solo-arena" className="hover:text-brand-500 transition-colors">Solo AI Projects</Link>
              </li>
              <li>
                <Link to="/create-hackathon" className="hover:text-brand-500 transition-colors">Create a Hackathon</Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-brand-500 transition-colors">Builder Dashboard</Link>
              </li>
            </ul>
          </div>

          {/* Community Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-primary">Community</h4>
            <ul className="space-y-2 text-sm text-ink-secondary">
              <li>
                <Link to="/hackathons" className="hover:text-brand-500 transition-colors inline-flex items-center gap-1">
                  For University Clubs <ArrowUpRight className="w-3 h-3 text-ink-muted" />
                </Link>
              </li>
              <li>
                <Link to="/create-hackathon" className="hover:text-brand-500 transition-colors inline-flex items-center gap-1">
                  Host an Event <ArrowUpRight className="w-3 h-3 text-ink-muted" />
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-brand-500 transition-colors">Find Teammates</Link>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-primary">Connect</h4>
            <div className="flex items-center gap-3">
              <a href="https://github.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-white border border-border-subtle hover:border-brand-500 hover:text-brand-500 flex items-center justify-center text-ink-muted transition-colors" aria-label="GitHub">
                <GithubIcon className="w-4 h-4" />
              </a>
              <a href="https://x.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-white border border-border-subtle hover:border-brand-500 hover:text-brand-500 flex items-center justify-center text-ink-muted transition-colors" aria-label="X Twitter">
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a href="https://discord.com" target="_blank" rel="noreferrer" className="w-9 h-9 rounded-lg bg-white border border-border-subtle hover:border-brand-500 hover:text-brand-500 flex items-center justify-center text-ink-muted transition-colors" aria-label="Discord">
                <DiscordIcon className="w-4 h-4" />
              </a>
            </div>
            <p className="text-xs text-ink-muted pt-2 leading-relaxed">
              Built for university students, developers, and creators.
            </p>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-ink-muted gap-4">
          <p>© 2026 HackOn. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-ink-primary cursor-pointer">Privacy Policy</span>
            <span className="hover:text-ink-primary cursor-pointer">Terms of Service</span>
            <span className="hover:text-ink-primary cursor-pointer">Community Guidelines</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
