import React from 'react';
import { Link } from 'react-router-dom';
import { useHackathon } from '../context/HackathonContext';
import {
  Plus,
  ArrowRight,
  Users,
  Clock,
  Code2,
  Trophy,
  GraduationCap,
  Heart,
  Globe,
  Rocket,
  UserPlus,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import Button from '../components/common/Button';
import { getTimeRemaining } from '../utils/helpers';
import { getHackathonTypeMeta } from '../utils/hackathonTypes';

export default function Landing() {
  const { hackathons, loading } = useHackathon();

  const displayedHackathons = hackathons.slice(0, 4);

  const formatCountdownLabel = (hackathon) => {
    if (hackathon.status === 'past') return 'Concluded';
    const target = hackathon.endDate || hackathon.registrationDeadline;
    if (!target) return hackathon.status === 'live' ? 'Active now' : 'Scheduled';
    const rem = getTimeRemaining(target);
    if (rem.isPast) return 'Window ended';
    if (rem.days > 0) return `${rem.days}d ${rem.hours}h left`;
    return `${rem.hours}h ${rem.minutes}m left`;
  };

  return (
    <div className="space-y-0 text-ink-primary">
      {/* ===================== HERO SECTION ===================== */}
      <section className="relative bg-white pt-12 md:pt-20 pb-16 md:pb-24 overflow-hidden border-b border-border-subtle">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-bl from-brand-50/70 via-surface-warm/40 to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Column: Headlines & Call to Action */}
            <div className="lg:col-span-7 space-y-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-xs font-semibold text-brand-500 shadow-warm-sm">
                <span className="w-2 h-2 rounded-full bg-brand-500" />
                <span>Your Hackathon. Your Time. Your Community.</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-ink-primary leading-[1.12]">
                Run a Hackathon <span className="text-brand-500">Anytime</span>. <br />
                With <span className="text-brand-500">Anyone</span>.
              </h1>

              <p className="text-base sm:text-lg text-ink-secondary max-w-xl leading-relaxed">
                Bring your friends, connect with developers, or gather your university community. Create a hackathon, build together, and turn ideas into real projects. No waiting. No boundaries.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link to="/create-hackathon">
                  <Button size="lg" variant="primary" icon={Plus}>
                    Create a Hackathon
                  </Button>
                </Link>
                <Link to="/hackathons">
                  <Button size="lg" variant="outline" icon={ArrowRight} iconPosition="right">
                    Explore Hackathons
                  </Button>
                </Link>
              </div>

              <div className="pt-4 border-t border-border-subtle flex flex-wrap items-center gap-6 text-xs text-ink-secondary">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-500" />
                  <span>No organizational red tape</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-500" />
                  <span>Start in under 3 minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-brand-500" />
                  <span>Solo AI projects or team sprints</span>
                </div>
              </div>
            </div>

            {/* Right Column: High Quality Photograph */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative rounded-2xl overflow-hidden shadow-warm-lg border border-border-subtle bg-white">
                  <img
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=85"
                    alt="University students and young developers collaborating around laptops"
                    className="w-full h-auto object-cover aspect-[4/3] hover:scale-102 transition-transform duration-500"
                  />
                  <div className="p-4 bg-white border-t border-border-subtle flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-brand-50 flex items-center justify-center text-brand-500">
                        <Users className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-ink-primary">Collaborate & Build</div>
                        <div className="text-[11px] text-ink-muted">Friends, classmates, and clubs</div>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-brand-500 bg-brand-50 px-2.5 py-1 rounded-full">
                      Free Forever
                    </span>
                  </div>
                </div>

                <div className="absolute -top-3 -right-3 sm:-right-4 bg-white rounded-xl shadow-warm-md border border-border-subtle p-3 flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-brand-500 text-white flex items-center justify-center">
                    <Rocket className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-ink-primary">Start Whenever</div>
                    <div className="text-[10px] text-ink-muted">Your schedule, your rules</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== EXPLAIN THE CORE IDEA ===================== */}
      <section className="bg-surface-secondary py-20 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-primary">
              Your Hackathon Starts When You Do.
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary">
              Don't wait months for someone else to organize a competition. HackOn empowers you to organize, join, or build real AI projects right now.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1: CREATE */}
            <div className="bg-white rounded-2xl border border-border-subtle p-8 shadow-card hover:shadow-card-hover transition-all duration-200 space-y-5 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-xl bg-brand-50 text-brand-500 border border-brand-100 flex items-center justify-center">
                  <Plus className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Experience 01</span>
                  <h3 className="text-2xl font-bold text-ink-primary">CREATE</h3>
                </div>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Have an idea? Start your own hackathon. Choose your challenge, invite people, and set the time.
                </p>
              </div>

              <div className="pt-4 border-t border-border-subtle">
                <Link to="/create-hackathon" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-500 hover:text-brand-600 group-hover:gap-3 transition-all">
                  <span>Create a Hackathon</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Card 2: JOIN */}
            <div className="bg-white rounded-2xl border border-border-subtle p-8 shadow-card hover:shadow-card-hover transition-all duration-200 space-y-5 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-xl bg-surface-warm text-brand-500 border border-surface-warm-border flex items-center justify-center">
                  <Users className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Experience 02</span>
                  <h3 className="text-2xl font-bold text-ink-primary">JOIN</h3>
                </div>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Bring your own solution in open hackathons, or solve specific problem statements set by community organizers.
                </p>
              </div>

              <div className="pt-4 border-t border-border-subtle">
                <Link to="/hackathons" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-500 hover:text-brand-600 group-hover:gap-3 transition-all">
                  <span>Explore Competitions</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Card 3: BUILD SOLO */}
            <div className="bg-white rounded-2xl border border-border-subtle p-8 shadow-card hover:shadow-card-hover transition-all duration-200 space-y-5 flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-14 h-14 rounded-xl bg-brand-50 text-brand-500 border border-brand-100 flex items-center justify-center">
                  <Code2 className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-500">Experience 03</span>
                  <h3 className="text-2xl font-bold text-ink-primary">BUILD WITH AI SOLO</h3>
                </div>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  Want to ship on your own? Solve solo AI developer project challenges or enter solo problem-solving hackathons.
                </p>
              </div>

              <div className="pt-4 border-t border-border-subtle">
                <Link to="/solo-arena" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-500 hover:text-brand-600 group-hover:gap-3 transition-all">
                  <span>Explore Challenges (A, B & C)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== COMMUNITY SECTION ===================== */}
      <section className="bg-white py-20 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="relative rounded-2xl overflow-hidden shadow-warm-md border border-border-subtle">
                <img
                  src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1000&q=85"
                  alt="Students and developers collaborating together"
                  className="w-full h-auto object-cover aspect-[4/3]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <p className="text-sm font-semibold">Launch a hackathon with your class, club, or friends in minutes.</p>
                  <p className="text-xs text-white/80 mt-0.5">Spontaneous, collaborative, and open anytime</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6 order-1 lg:order-2">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-500">
                  <Heart className="w-4 h-4 text-brand-500" />
                  <span>Built for People Who Love Building</span>
                </div>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-primary">
                  Better Ideas Happen Together.
                </h2>
                <p className="text-base text-ink-secondary leading-relaxed">
                  Traditional hackathons make you wait for an annual conference. HackOn turns hackathons into a spontaneous habit for you and your community.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    icon: GraduationCap,
                    title: 'Create hackathons with classmates',
                    desc: 'Spin up a weekend sprint for your course, study group, or campus club.'
                  },
                  {
                    icon: UserPlus,
                    title: 'Invite friends and developers',
                    desc: 'Share a link or publish directly to the builder network.'
                  },
                  {
                    icon: Users,
                    title: 'Build teams and collaborate',
                    desc: 'Find teammates with complementary skills or tackle challenges in small teams.'
                  },
                  {
                    icon: Trophy,
                    title: 'Organize university competitions',
                    desc: 'Host department-wide coding hackathons without technical overhead.'
                  },
                  {
                    icon: Globe,
                    title: 'Host community challenges',
                    desc: 'Spark open-source and AI developer builds for your community.'
                  },
                  {
                    icon: Sparkles,
                    title: 'Connect with other builders',
                    desc: 'Exchange feedback, review demos, and ship real software.'
                  }
                ].map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div key={idx} className="p-3.5 rounded-xl bg-surface-secondary border border-border-subtle flex items-start gap-3">
                      <div className="w-8 h-8 rounded-lg bg-brand-50 text-brand-500 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5">
                        <h4 className="text-sm font-semibold text-ink-primary">{item.title}</h4>
                        <p className="text-xs text-ink-secondary leading-snug">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== REAL COMMUNITY HACKATHONS SECTION ===================== */}
      <section className="bg-surface-warm py-20 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-500 mb-1">
                <Clock className="w-4 h-4" />
                <span>Live Platform Events</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-primary">
                Community Hackathons
              </h2>
              <p className="text-sm text-ink-secondary mt-1">
                Real hackathons created by the community — join an active event or launch your own right now.
              </p>
            </div>

            <Link to="/hackathons">
              <Button variant="outline" icon={ArrowRight} iconPosition="right">
                View All Hackathons
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-white rounded-xl border border-border-subtle p-5 h-56 animate-pulse space-y-3">
                  <div className="h-4 w-20 bg-surface-secondary rounded" />
                  <div className="h-5 w-3/4 bg-surface-secondary rounded" />
                  <div className="h-10 w-full bg-surface-secondary rounded" />
                </div>
              ))}
            </div>
          ) : displayedHackathons.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {displayedHackathons.map((h) => {
                const typeMeta = getHackathonTypeMeta(h.hackathonType);
                return (
                <div
                  key={h.id}
                  className="bg-white rounded-xl border border-border-subtle p-5 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col justify-between space-y-4 group"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                          h.status === 'live'
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                            : h.status === 'past'
                            ? 'bg-surface-secondary text-ink-muted border border-border-subtle'
                            : 'bg-sky-50 text-sky-600 border border-sky-200'
                        }`}
                      >
                        {h.status === 'live' ? '● LIVE' : h.status?.toUpperCase() || 'UPCOMING'}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${typeMeta.badgeClass}`}>
                        {typeMeta.code}. {typeMeta.shortLabel}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-ink-primary group-hover:text-brand-500 transition-colors line-clamp-1">
                        {h.title}
                      </h3>
                      <p className="text-xs text-brand-500 font-medium mt-0.5">
                        {h.organizer?.name || 'Community Organizer'}
                      </p>
                    </div>

                    <p className="text-xs text-ink-secondary line-clamp-2 leading-relaxed">
                      {h.tagline || h.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-border-subtle text-xs text-ink-muted">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1 text-ink-secondary">
                        <Clock className="w-3.5 h-3.5 text-ink-muted" />
                        {formatCountdownLabel(h)}
                      </span>
                      <span className="flex items-center gap-1 font-medium text-ink-primary">
                        <Users className="w-3.5 h-3.5 text-ink-muted" />
                        {h.participantsCount || 0}
                      </span>
                    </div>

                    <div className="text-[11px] text-ink-muted">
                      Format: <span className="font-medium text-ink-secondary">{h.format}</span>
                    </div>

                    <Link to={`/hackathons/${h.id}`} className="block pt-1">
                      <Button size="sm" variant={h.status === 'live' ? 'primary' : 'outline'} className="w-full">
                        {h.status === 'live' ? 'Join Hackathon' : 'View Event'}
                      </Button>
                    </Link>
                  </div>
                </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-border-subtle p-10 text-center space-y-4 shadow-card max-w-2xl mx-auto">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center mx-auto">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-ink-primary">
                No Community Hackathons Active Yet
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                HackOn only displays real competitions created by users — no placeholder events. Launch the first hackathon for your friends or explore Solo AI Project Challenges anytime.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link to="/create-hackathon">
                  <Button size="md" variant="primary" icon={Plus}>
                    Create a Hackathon
                  </Button>
                </Link>
                <Link to="/solo-arena">
                  <Button size="md" variant="outline" icon={Code2}>
                    Solo AI Challenges
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===================== HOW IT WORKS ===================== */}
      <section id="how-it-works" className="bg-white py-20 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-ink-primary">
              How HackOn Works
            </h2>
            <p className="text-sm sm:text-base text-ink-secondary">
              A clear, straightforward path from inspiration to a completed project.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {[
              {
                step: '01',
                title: 'Start or discover a hackathon',
                desc: 'Pick an interesting problem or create your own custom hackathon. Define how long it runs and what you want to build.'
              },
              {
                step: '02',
                title: 'Invite friends or build with AI solo',
                desc: 'Form a team with classmates or tackle hands-on AI developer projects independently in the Solo Arena.'
              },
              {
                step: '03',
                title: 'Build, collaborate, and submit',
                desc: 'Code, test, and submit your GitHub repo and live demo. Showcase what you shipped.'
              }
            ].map((step, idx) => (
              <div
                key={idx}
                className="p-8 rounded-2xl bg-surface-secondary border border-border-subtle relative space-y-4 shadow-card hover:shadow-card-hover transition-all"
              >
                <div className="text-5xl font-black font-mono text-brand-200">
                  {step.step}
                </div>
                <h3 className="text-lg font-bold text-ink-primary">
                  {step.title}
                </h3>
                <p className="text-sm text-ink-secondary leading-relaxed">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== FINAL CALL TO ACTION ===================== */}
      <section className="bg-surface-warm py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-5xl font-extrabold text-ink-primary tracking-tight">
              Stop Waiting. Start Building.
            </h2>
            <p className="text-base sm:text-lg text-ink-secondary max-w-xl mx-auto leading-relaxed">
              Your next hackathon could start today. Bring your people and make something amazing.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/create-hackathon">
              <Button size="lg" variant="primary" icon={Rocket}>
                Start Your Hackathon
              </Button>
            </Link>
            <Link to="/solo-arena">
              <Button size="lg" variant="outline">
                Try Solo AI Projects
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
