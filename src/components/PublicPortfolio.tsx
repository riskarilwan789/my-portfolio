import {
  ArrowRight,
  ArrowUp,
  Award,
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  Code2,
  Database,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Github,
  GraduationCap,
  Linkedin,
  Lock,
  Mail,
  Send,
  Shield,
  ShieldCheck,
  Terminal,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type {
  CertificateItem,
  PortfolioPayload,
  ProjectItem,
  SkillCategory,
} from '../types.ts';
import { Navbar } from './Navbar.tsx';

interface PublicPortfolioProps {
  data: PortfolioPayload;
}

const SUBTLE_PARTICLES = [
  { top: '12%', left: '8%', size: 4, dur: '10s', delay: '0s' },
  { top: '26%', left: '19%', size: 3, dur: '13s', delay: '1.2s' },
  { top: '18%', left: '46%', size: 5, dur: '12s', delay: '2.4s' },
  { top: '34%', left: '62%', size: 3, dur: '9.5s', delay: '0.6s' },
  { top: '14%', left: '84%', size: 4, dur: '11.5s', delay: '1.8s' },
  { top: '52%', left: '14%', size: 3, dur: '14s', delay: '3.1s' },
  { top: '68%', left: '34%', size: 4, dur: '11s', delay: '0.9s' },
  { top: '74%', left: '72%', size: 5, dur: '13.5s', delay: '2.1s' },
  { top: '58%', left: '90%', size: 3, dur: '10.5s', delay: '1.4s' },
  { top: '84%', left: '52%', size: 3, dur: '12.5s', delay: '2.8s' },
];

function safeExternalUrl(url: string | undefined | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function useHeroTyping(fullName: string, roleTitle: string): {
  typedName: string;
  typedRole: string;
  activeTarget: 'name' | 'role' | 'done';
} {
  const [typedName, setTypedName] = useState(fullName);
  const [typedRole, setTypedRole] = useState(roleTitle);
  const [activeTarget, setActiveTarget] = useState<'name' | 'role' | 'done'>('done');

  useEffect(() => {
    if (!fullName) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedName(fullName);
      setTypedRole(roleTitle);
      setActiveTarget('done');
      return;
    }

    setTypedName('');
    setTypedRole('');
    setActiveTarget('name');

    let nameIdx = 0;
    let roleIdx = 0;
    let roleTimer: number | undefined;

    const nameTimer = window.setInterval(() => {
      nameIdx += 1;
      setTypedName(fullName.slice(0, nameIdx));
      if (nameIdx >= fullName.length) {
        window.clearInterval(nameTimer);
        if (!roleTitle) {
          setActiveTarget('done');
          return;
        }
        setActiveTarget('role');
        roleTimer = window.setInterval(() => {
          roleIdx += 1;
          setTypedRole(roleTitle.slice(0, roleIdx));
          if (roleIdx >= roleTitle.length) {
            if (roleTimer) window.clearInterval(roleTimer);
            setActiveTarget('done');
          }
        }, 48);
      }
    }, 75);

    return () => {
      window.clearInterval(nameTimer);
      if (roleTimer) window.clearInterval(roleTimer);
    };
  }, [fullName, roleTitle]);

  return { typedName, typedRole, activeTarget };
}

function useInViewOnce(threshold = 0.14) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
}

function RevealBlock({
  children,
  className = '',
  delayMs = 0,
  id,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  id?: string;
}) {
  const { ref, isVisible } = useInViewOnce(0.12);

  return (
    <div
      ref={ref}
      id={id}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`reveal-section ${isVisible ? 'is-visible' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

function getSkillIcon(category: SkillCategory, name: string) {
  const lower = name.toLowerCase();
  if (lower.includes('sql')) return Database;
  if (lower.includes('excel') || lower.includes('power bi')) return FileSpreadsheet;
  if (category === 'Cybersecurity') return Lock;
  if (category === 'Data Analytics') return BarChart3;
  return Terminal;
}

function ImageWithFallback({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`bg-gradient-to-br from-[var(--bg-card-elevated)] to-[var(--bg-card)] flex flex-col items-center justify-center p-6 text-center text-[var(--text-secondary)] ${className}`}
      >
        <Shield className="w-8 h-8 text-[#FF9E00] mb-2" />
        <span className="text-xs font-medium text-[var(--text-muted)]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

function SectionHeadingWithLines({
  title,
  accentWord,
}: {
  title: string;
  accentWord?: string;
}) {
  return (
    <div className="flex items-center justify-center gap-4 sm:gap-6">
      <span
        aria-hidden="true"
        className="h-[1.5px] flex-1 max-w-[140px] sm:max-w-[220px] bg-gradient-to-r from-transparent to-[#FF9E00]"
      />
      <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap text-center">
        {title}
        {accentWord ? (
          <>
            {' '}
            <span className="text-[#FF9E00]">{accentWord}</span>
          </>
        ) : null}
      </h2>
      <span
        aria-hidden="true"
        className="h-[1.5px] flex-1 max-w-[140px] sm:max-w-[220px] bg-gradient-to-l from-transparent to-[#FF9E00]"
      />
    </div>
  );
}

export function PublicPortfolio({ data }: PublicPortfolioProps) {
  const { profile, skills, projects, certificates, learningJourney, achievements, resume } = data;

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(null);
  const [skillFilter, setSkillFilter] = useState<'All' | SkillCategory>('All');
  const [activeJourneyIndex, setActiveJourneyIndex] = useState(0);

  // Contact form state
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [contactFeedback, setContactFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const { typedName, typedRole, activeTarget } = useHeroTyping(profile.name, profile.role_label);
  const { ref: skillsRef, isVisible: skillsVisible } = useInViewOnce(0.15);
  const firstSpaceIdx = profile.name.indexOf(' ');
  const typedFirst = firstSpaceIdx === -1 ? typedName : typedName.slice(0, firstSpaceIdx);
  const typedRest = firstSpaceIdx === -1 ? '' : typedName.slice(firstSpaceIdx);

  const filteredSkills = skillFilter === 'All' ? skills : skills.filter((s) => s.category === skillFilter);

  const handleSendMessage = async (e: FormEvent) => {
    e.preventDefault();
    setContactFeedback(null);

    if (senderName.trim().length < 2) {
      setContactFeedback({ type: 'error', text: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setContactFeedback({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (subject.trim().length < 2) {
      setContactFeedback({ type: 'error', text: 'Please enter a subject.' });
      return;
    }
    if (body.trim().length < 5) {
      setContactFeedback({ type: 'error', text: 'Please enter a message (at least 5 characters).' });
      return;
    }

    setSending(true);
    try {
      const formBody = new URLSearchParams({
        'form-name': 'contact',
        sender_name: senderName.trim(),
        sender_email: senderEmail.trim(),
        subject: subject.trim(),
        body: body.trim(),
      }).toString();

      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody,
      });

      if (!res.ok) {
        throw new Error('Unable to submit form.');
      }

      setContactFeedback({
        type: 'success',
        text: `Your message has been sent securely to ${profile.name}.`,
      });
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setBody('');
    } catch {
      setContactFeedback({
        type: 'error',
        text: `Unable to submit online right now. Please email ${profile.email} directly.`,
      });
    } finally {
      setSending(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const safeLinkedin = safeExternalUrl(profile.linkedin_url);
  const safeGithub = safeExternalUrl(profile.github_url);

  return (
    <div id="top" className="min-h-screen bg-[var(--bg-page)] text-[var(--text-secondary)] transition-colors duration-300">
      <Navbar ownerName={profile.name} />

      {/* 1. HERO SECTION — Exact Reference 2-Column Split with Glowing Cyber Shield & Orbital Ring */}
      <section className="dark-hero-glow border-b border-[var(--border-subtle)] overflow-x-clip relative">
        {/* Decorative Corner Orange Diagonal Slice + Dot Matrix Grids */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute top-0 left-0 w-44 h-24 bg-gradient-to-br from-[#FF9E00]/22 to-transparent pointer-events-none"
          style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute bottom-0 right-0 w-56 h-24 bg-gradient-to-tl from-[#FF9E00]/28 to-transparent pointer-events-none"
          style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }}
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute left-3 bottom-12 w-12 h-36 amber-dot-grid opacity-70 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute right-4 top-16 w-20 h-28 amber-dot-grid opacity-70 pointer-events-none"
        />

        {/* Subtle Ambient Floating Orange Particles */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none">
          {SUBTLE_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="orange-particle absolute rounded-full bg-[#FF9E00]"
              style={{
                top: p.top,
                left: p.left,
                width: `${p.size}px`,
                height: `${p.size}px`,
                boxShadow: '0 0 8px rgba(255, 158, 0, 0.55)',
                ['--p-dur' as string]: p.dur,
                ['--p-delay' as string]: p.delay,
              }}
            />
          ))}
        </div>

        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 lg:py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Column: Badge + Typed Name Headline + Typed Role + Bio + Dual CTA + Social Icons */}
            <div className="lg:col-span-6 space-y-6 order-2 lg:order-1">
              {/* Amber Outlined Role Pill Badge with Typed Professional Title */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--accent-soft)] border border-[var(--border-amber)] text-[var(--accent-text)] text-xs font-semibold tracking-wide min-h-[30px]">
                <Shield className="w-3.5 h-3.5 shrink-0" />
                <span aria-label={profile.role_label}>
                  {typedRole}
                  {activeTarget === 'role' && (
                    <span
                      aria-hidden="true"
                      className="inline-block w-[1.5px] h-3.5 ml-0.5 bg-[#FF9E00] align-middle typing-cursor"
                    />
                  )}
                </span>
              </div>

              {/* Bold Two-Line Hero Title with Typing Name & Blinking Cursor */}
              <div className="space-y-2">
                <h1
                  aria-label={`Hi, I'm ${profile.name}`}
                  className="font-display font-bold text-[var(--text-primary)] tracking-tight leading-[1.06]"
                  style={{ fontSize: 'clamp(2.5rem, 5.4vw, 4.35rem)' }}
                >
                  <span className="block">Hi, I&apos;m</span>
                  <span className="inline-flex items-baseline flex-wrap min-h-[1.08em]">
                    <span className="text-[#FF9E00]">{typedFirst}</span>
                    <span>{typedRest}</span>
                    <span
                      aria-hidden="true"
                      className="inline-block w-[3px] h-[0.86em] ml-1.5 bg-[var(--text-primary)] align-middle typing-cursor"
                    />
                  </span>
                </h1>

                <p className="text-base sm:text-lg font-semibold text-[var(--text-primary)] pt-1">
                  {profile.hero_left_copy} <span className="text-[#FF9E00] mx-1.5">|</span>{' '}
                  <span className="text-[var(--text-body)] font-medium">{profile.education_degree}</span>
                </p>
              </div>

              <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed max-w-[54ch]">
                {profile.hero_right_copy}
              </p>

              {/* Dual Action Buttons: Filled Amber Gradient + Amber Outlined Resume Button with Shine */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full amber-gradient-btn text-sm font-semibold amber-glow-shadow whitespace-nowrap"
                >
                  <span>View My Projects</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <a
                  href={resume ? resume.file_url : '#resume'}
                  download={resume ? resume.filename : undefined}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--bg-card)]/90 hover:bg-[var(--accent-soft)] border border-[var(--border-amber)] text-[var(--text-primary)] text-sm font-semibold amber-shine-btn whitespace-nowrap"
                >
                  <span>Download Resume</span>
                  <Download className="w-4 h-4 text-[var(--accent-text)]" />
                </a>
              </div>

              {/* Circular Social Icon Row (LinkedIn, GitHub, Email) */}
              <div className="flex items-center gap-3 pt-2">
                {safeLinkedin && (
                  <a
                    href={safeLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Profile"
                    className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border-amber)] hover:bg-gradient-to-br hover:from-[#FFC300] hover:to-[#F57C00] hover:text-[#09090B] text-[var(--text-primary)] flex items-center justify-center amber-shine-btn"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {safeGithub && (
                  <a
                    href={safeGithub}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub Profile"
                    className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border-amber)] hover:bg-gradient-to-br hover:from-[#FFC300] hover:to-[#F57C00] hover:text-[#09090B] text-[var(--text-primary)] flex items-center justify-center amber-shine-btn"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Email Riska Rilwan"
                  className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border-amber)] hover:bg-gradient-to-br hover:from-[#FFC300] hover:to-[#F57C00] hover:text-[#09090B] text-[var(--text-primary)] flex items-center justify-center amber-shine-btn"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right Column: Glowing Golden-Amber Shield + Lock Backdrop + Floating Portrait + Orbital Light Ring */}
            <div className="lg:col-span-6 order-1 lg:order-2 flex items-center justify-center relative">
              <div className="relative w-full max-w-[470px] aspect-[4/4.1] flex items-center justify-center">
                {/* Warm Ambient Golden-Orange Glow */}
                <div
                  aria-hidden="true"
                  className="absolute inset-8 rounded-full bg-[#FF9E00]/22 blur-3xl pointer-events-none"
                />

                {/* Large Glowing Amber Shield & Lock Artwork Behind Portrait */}
                <svg
                  viewBox="0 0 320 360"
                  aria-hidden="true"
                  className="absolute left-0 sm:left-2 top-8 w-[64%] h-auto drop-shadow-[0_0_28px_rgba(255,158,0,0.28)] pointer-events-none"
                >
                  <defs>
                    <linearGradient id="cyberShieldFill" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFC300" stopOpacity="0.28" />
                      <stop offset="55%" stopColor="#FF9E00" stopOpacity="0.14" />
                      <stop offset="100%" stopColor="#F57C00" stopOpacity="0.06" />
                    </linearGradient>
                    <linearGradient id="cyberShieldStroke" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFC300" />
                      <stop offset="100%" stopColor="#F57C00" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M160 18 L286 64 V166 C286 248 230 308 160 342 C90 308 34 248 34 166 V64 Z"
                    fill="url(#cyberShieldFill)"
                    stroke="url(#cyberShieldStroke)"
                    strokeWidth="3.5"
                  />
                  <path
                    d="M160 38 L266 76 V164 C266 234 218 286 160 316 C102 286 54 234 54 164 V76 Z"
                    fill="none"
                    stroke="url(#cyberShieldStroke)"
                    strokeOpacity="0.45"
                    strokeWidth="1.5"
                  />
                  {/* Padlock Icon inside Shield */}
                  <path
                    d="M132 146 V126 C132 108 144 96 160 96 C176 96 188 108 188 126 V146"
                    fill="none"
                    stroke="#FFC300"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <rect
                    x="116"
                    y="144"
                    width="88"
                    height="74"
                    rx="14"
                    fill="url(#cyberShieldStroke)"
                  />
                  <circle cx="160" cy="176" r="9" fill="#09090B" />
                  <path d="M156 181 H164 L166 198 H154 Z" fill="#09090B" />
                </svg>

                {/* Riska's Real Portrait with Subtle Floating Animation */}
                <div className="relative z-10 ml-auto mr-2 sm:mr-4 w-[66%] sm:w-[64%] aspect-[3/3.9] rounded-3xl overflow-hidden border-2 border-[#FF9E00]/65 shadow-[0_24px_54px_-16px_rgba(0,0,0,0.75)] bg-[var(--bg-card)] animate-hero-float">
                  <ImageWithFallback
                    src={profile.profile_image_url}
                    alt={`${profile.name} portrait`}
                    fallbackTitle={profile.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                {/* Sweeping Glowing Golden-Orange Orbital Ring Overlay */}
                <svg
                  viewBox="0 0 460 220"
                  aria-hidden="true"
                  className="absolute bottom-2 inset-x-0 w-full h-auto z-20 pointer-events-none"
                >
                  <defs>
                    <linearGradient id="orbitalGlow" x1="0%" y1="50%" x2="100%" y2="50%">
                      <stop offset="0%" stopColor="#FF9E00" stopOpacity="0.1" />
                      <stop offset="35%" stopColor="#FFC300" stopOpacity="0.95" />
                      <stop offset="75%" stopColor="#FF9E00" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#F57C00" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>
                  <ellipse
                    cx="235"
                    cy="110"
                    rx="205"
                    ry="54"
                    transform="rotate(-14 235 110)"
                    fill="none"
                    stroke="url(#orbitalGlow)"
                    strokeWidth="3"
                  />
                  <circle cx="408" cy="64" r="4.5" fill="#FFC300" />
                  <circle cx="62" cy="148" r="3.5" fill="#FF9E00" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT ME & EDUCATION BAND — Exact Reference 3-Column Layout */}
      <section id="about" className="dark-editorial-glow border-b border-[var(--border-subtle)] relative overflow-x-clip">
        <div
          aria-hidden="true"
          className="hidden lg:block absolute left-3 top-20 w-10 h-32 amber-dot-grid opacity-70 pointer-events-none"
        />

        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Portrait with Minimal Top-Left & Bottom-Right L-Shaped Corner Accents */}
            <RevealBlock className="lg:col-span-4 flex justify-center lg:justify-start">
              <div className="relative w-full max-w-[320px]">
                {/* Top-Left L-Shaped Corner Line */}
                <svg
                  viewBox="0 0 56 56"
                  aria-hidden="true"
                  className="absolute -top-2.5 -left-2.5 w-14 h-14 pointer-events-none"
                >
                  <path
                    d="M2 50 V18 A16 16 0 0 1 18 2 H50"
                    fill="none"
                    stroke="#FF9E00"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>

                {/* Bottom-Right L-Shaped Corner Line */}
                <svg
                  viewBox="0 0 56 56"
                  aria-hidden="true"
                  className="absolute -bottom-2.5 -right-2.5 w-14 h-14 pointer-events-none"
                >
                  <path
                    d="M54 6 V38 A16 16 0 0 1 38 54 H6"
                    fill="none"
                    stroke="#FF9E00"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-[var(--bg-card)] shadow-[0_20px_48px_-16px_rgba(255,158,0,0.22)]">
                  <ImageWithFallback
                    src={profile.profile_image_url}
                    alt={`${profile.name} portrait`}
                    fallbackTitle={profile.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>
            </RevealBlock>

            {/* Center About Bio + Learn More Outlined Pill */}
            <RevealBlock delayMs={80} className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="w-8 h-[2px] bg-[#FF9E00]" />
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--accent-text)]">
                  About Me
                </span>
              </div>

              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tracking-tight leading-[1.12]">
                {profile.about_heading}
              </h2>

              <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
                {profile.about_body}
              </p>

              <div className="pt-1">
                <a
                  href="#journey"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[var(--border-amber)] hover:bg-gradient-to-r hover:from-[#FFC300] hover:to-[#FF9E00] text-[var(--accent-text)] hover:text-[#09090B] text-xs sm:text-sm font-semibold amber-shine-btn whitespace-nowrap"
                >
                  <span>Learn More</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </RevealBlock>

            {/* Right Stacked Education & Info Cards (Exact Reference Match) */}
            <RevealBlock id="education" delayMs={150} className="lg:col-span-4 space-y-3">
              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-amber)] rounded-xl px-4 py-3.5 flex items-center gap-3.5 transition-colors shadow-[var(--shadow-card)]">
                <span className="w-10 h-10 rounded-lg bg-[var(--accent-soft)] border border-[var(--border-amber)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] leading-snug">
                  {profile.education_degree}
                </p>
              </div>

              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-amber)] rounded-xl px-4 py-3.5 flex items-center gap-3.5 transition-colors shadow-[var(--shadow-card)]">
                <span className="w-10 h-10 rounded-lg bg-[var(--accent-soft)] border border-[var(--border-amber)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] leading-snug">
                    {profile.education_faculty}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">{profile.education_university}</p>
                </div>
              </div>

              <a
                href={`mailto:${profile.email}`}
                className="bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-amber)] rounded-xl px-4 py-3.5 flex items-center gap-3.5 transition-colors shadow-[var(--shadow-card)]"
              >
                <span className="w-10 h-10 rounded-lg bg-[var(--accent-soft)] border border-[var(--border-amber)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </span>
                <span className="text-xs sm:text-sm font-medium text-[var(--text-primary)] break-all">
                  {profile.email}
                </span>
              </a>

              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-amber)] rounded-xl px-4 py-3.5 flex items-center gap-3.5 transition-colors shadow-[var(--shadow-card)]">
                <span className="w-10 h-10 rounded-lg bg-[var(--accent-soft)] border border-[var(--border-amber)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] leading-snug">
                    {profile.role_label} · <span className="tabular-nums text-[var(--accent-text)]">{profile.year_label}</span>
                  </p>
                  <p className="text-xs text-[var(--text-muted)] truncate">{profile.footer_tagline}</p>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* 3. TECHNICAL SKILLS SECTION — Animated Icons & Skill Bars on Visibility */}
      <section id="skills" className="dark-surface-pattern border-b border-[var(--border-subtle)]">
        <div ref={skillsRef} className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 lg:py-20">
          <RevealBlock>
            <SectionHeadingWithLines title="Technical" accentWord="Skills" />

            {/* Clean Interactive Category Filter Tabs */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {(['All', 'Cybersecurity', 'Programming', 'Data Analytics'] as const).map((cat) => {
                const active = skillFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSkillFilter(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'amber-gradient-btn shadow-sm'
                        : 'bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-amber)] text-[var(--text-muted)] hover:text-[var(--text-primary)] amber-shine-btn'
                    }`}
                  >
                    {cat === 'All' ? `All Skills (${skills.length})` : cat}
                  </button>
                );
              })}
            </div>
          </RevealBlock>

          {/* Horizontal Icon-Card Skill Tiles with Animated Icons & Bars */}
          <div className="mt-9 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredSkills.map((skill, idx) => {
              const Icon = getSkillIcon(skill.category, skill.name);
              const staggerMs = Math.min(idx * 35, 320);
              return (
                <div
                  key={skill.id}
                  style={{ transitionDelay: `${staggerMs}ms` }}
                  className={`group bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[var(--border-amber)] rounded-2xl p-5 flex flex-col items-center text-center justify-between gap-3 shadow-[var(--shadow-card)] hover:-translate-y-1 transition-all duration-500 ${
                    skillsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                  }`}
                >
                  <div
                    style={{ transitionDelay: `${staggerMs + 60}ms` }}
                    className={`w-12 h-12 rounded-xl bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] group-hover:border-[var(--border-amber)] group-hover:bg-[var(--accent-soft)] flex items-center justify-center transition-all duration-500 ${
                      skillsVisible ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
                    }`}
                  >
                    <Icon className="w-6 h-6 text-[#FF9E00] group-hover:scale-110 transition-transform duration-300" />
                  </div>

                  <div className="space-y-1 w-full">
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
                      {skill.name}
                    </h3>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">{skill.level_label}</p>
                  </div>

                  <div className="w-full space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-[var(--bg-track)] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#FFC300] to-[#F57C00] origin-left transition-transform duration-700 ease-out"
                        style={{
                          width: `${Math.min(100, Math.max(10, skill.proficiency))}%`,
                          transform: skillsVisible ? 'scaleX(1)' : 'scaleX(0)',
                          transitionDelay: `${staggerMs + 120}ms`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. MY PROJECTS SECTION — Golden-Amber Framed Container Matching Reference */}
      <section id="projects" className="bg-[var(--bg-page)] border-b border-[var(--border-subtle)] transition-colors duration-300">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 lg:py-20">
          <RevealBlock>
            <div className="relative rounded-3xl border border-[var(--border-amber)] bg-[var(--bg-section-alt)]/55 px-5 sm:px-8 pt-10 pb-8 sm:pb-10 shadow-[var(--shadow-card)]">
              {/* Overlapping Centered Heading Flanking Amber Line */}
              <div className="-mt-16 mb-8 bg-[var(--bg-page)] px-4 w-fit mx-auto rounded-full">
                <SectionHeadingWithLines title="My" accentWord="Projects" />
              </div>

              {projects.length === 0 ? (
                <div className="p-12 rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-center text-[var(--text-muted)]">
                  <p className="text-base font-medium text-[var(--text-primary)]">No projects have been published yet.</p>
                </div>
              ) : (
                <div className={`grid grid-cols-1 sm:grid-cols-2 ${projects.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} gap-5`}>
                  {projects.map((project) => {
                    const techParts = project.technologies
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean);
                    const safeRepoUrl = safeExternalUrl(project.github_url);

                    return (
                      <article
                        key={project.id}
                        className="group bg-[var(--bg-card)] border border-[var(--border-subtle)] hover:border-[#FF9E00]/80 rounded-2xl overflow-hidden transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_18px_36px_-14px_rgba(255,158,0,0.28)] flex flex-col shadow-[var(--shadow-card)]"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--bg-card-elevated)] border-b border-[var(--border-subtle)]">
                          <ImageWithFallback
                            src={project.image_url}
                            alt={project.title}
                            fallbackTitle={project.title}
                            className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-500 ease-out"
                          />
                        </div>

                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                              <span className="tabular-nums font-semibold text-[var(--accent-text)]">
                                Project {project.project_number}
                              </span>
                              {Boolean(project.is_sample) && (
                                <span className="text-[var(--text-subtle)]">Sample</span>
                              )}
                            </div>

                            <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
                              {project.title}
                            </h3>

                            <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-3">
                              {project.description}
                            </p>

                            <p className="text-[11px] font-mono text-[var(--text-body)] pt-1">
                              {techParts.join(' · ')}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setSelectedProject(project)}
                                className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                              >
                                View Details
                              </button>
                              {safeRepoUrl && (
                                <a
                                  href={safeRepoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`GitHub Repository for ${project.title}`}
                                  className="text-[var(--text-muted)] hover:text-[var(--accent-text)] transition-colors"
                                >
                                  <Github className="w-3.5 h-3.5" />
                                </a>
                              )}
                            </div>

                            <button
                              type="button"
                              aria-label={`Open ${project.title}`}
                              onClick={() => setSelectedProject(project)}
                              className="w-8 h-8 rounded-full border border-[var(--border-amber)] group-hover:bg-gradient-to-br group-hover:from-[#FFC300] group-hover:to-[#F57C00] text-[var(--accent-text)] group-hover:text-[#09090B] flex items-center justify-center transition-all duration-200 cursor-pointer shrink-0"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </RevealBlock>
        </div>
      </section>

      {/* 5. DUAL SPLIT BAND: CERTIFICATIONS & ACHIEVEMENTS | MY RESUME / CV (Exact Reference Match) */}
      <section className="bg-[var(--bg-section-alt)] border-b border-[var(--border-subtle)] transition-colors duration-300">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-0 lg:divide-x lg:divide-[var(--border-subtle)] items-start">
            {/* Left Split: My Certificates & Achievements */}
            <RevealBlock id="certifications" className="lg:col-span-6 lg:pr-10 space-y-6">
              <div className="space-y-2">
                <p className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-text)]">
                  <Trophy className="w-4 h-4" />
                  <span>My Certificates</span>
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
                  Professional <span className="text-[#FF9E00]">Certifications</span>
                </h2>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Official course completion certificates, achievement documents, and academic milestones uploaded by{' '}
                  {profile.name}.
                </p>
              </div>

              {/* Uploaded Certificates */}
              {certificates.length === 0 ? (
                <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex items-center gap-4 shadow-[var(--shadow-card)]">
                  <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] border border-[var(--border-amber)] flex items-center justify-center shrink-0">
                    <Award className="w-5 h-5 text-[var(--accent-text)]" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)]">No Certificates Uploaded Yet</h3>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">
                      Certificates uploaded through the Owner Portal will appear here with image or PDF preview support.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--border-amber)] bg-[var(--bg-card)] p-4 flex items-center justify-between gap-4 transition-colors shadow-[var(--shadow-card)]"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-14 h-11 rounded-lg bg-[var(--bg-card-elevated)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 overflow-hidden">
                          {cert.file_type === 'image' ? (
                            <ImageWithFallback
                              src={cert.file_url}
                              alt={cert.title}
                              fallbackTitle={cert.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileText className="w-5 h-5 text-[var(--accent-text)]" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">{cert.title}</h3>
                          <p className="text-xs text-[var(--text-muted)]">
                            {cert.issuer} · <span className="font-mono text-[var(--accent-text)]">{cert.issue_date}</span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedCertificate(cert)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[var(--border-amber)] hover:bg-gradient-to-r hover:from-[#FFC300] hover:to-[#FF9E00] text-[var(--accent-text)] hover:text-[#09090B] text-xs font-semibold amber-shine-btn cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>View</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Academic & Personal Milestones (Achievements) */}
              {achievements.length > 0 && (
                <div className="space-y-3 pt-1">
                  <p className="text-xs font-mono uppercase tracking-[0.15em] text-[var(--text-muted)]">
                    Academic &amp; Personal Milestones
                  </p>
                  {achievements.map((ach) => (
                    <div
                      key={ach.id}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-[var(--shadow-card)]"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{ach.title}</h3>
                        <span className="text-xs font-mono text-[var(--accent-text)] tabular-nums shrink-0">
                          {ach.date_label}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{ach.description}</p>
                    </div>
                  ))}
                </div>
              )}

              {certificates.length > 0 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedCertificate(certificates[0])}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[var(--border-amber)] hover:bg-gradient-to-r hover:from-[#FFC300] hover:to-[#FF9E00] text-[var(--accent-text)] hover:text-[#09090B] text-xs sm:text-sm font-semibold amber-shine-btn cursor-pointer"
                  >
                    <span>View Certificates</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </RevealBlock>

            {/* Right Split: My Resume / Download My CV + Glowing 3D Amber PDF Emblem */}
            <RevealBlock
              id="resume"
              delayMs={90}
              className="lg:col-span-6 lg:pl-10 flex flex-col sm:flex-row sm:items-center justify-between gap-8 h-full"
            >
              <div className="space-y-4 flex-1">
                <p className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-text)]">
                  <FileText className="w-4 h-4" />
                  <span>My Resume</span>
                </p>

                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
                  Download My <span className="text-[#FF9E00]">CV</span>
                </h2>

                {resume ? (
                  <div className="space-y-1.5">
                    <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                      Latest PDF: <strong className="text-[var(--text-primary)]">{resume.filename}</strong>
                    </p>
                    <p className="text-xs font-mono text-[var(--accent-text)] tabular-nums">
                      {formatBytes(resume.file_size)} · Updated{' '}
                      {new Date(resume.uploaded_at + 'Z').toLocaleDateString()}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    No resume PDF has been uploaded yet. Once {profile.name} uploads a resume in the Owner Portal, it
                    will be available here for instant download.
                  </p>
                )}

                <div className="pt-2">
                  {resume ? (
                    <a
                      href={resume.file_url}
                      download={resume.filename}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-[var(--border-amber)] hover:bg-gradient-to-r hover:from-[#FFC300] hover:to-[#FF9E00] text-[var(--text-primary)] hover:text-[#09090B] text-xs sm:text-sm font-semibold amber-shine-btn whitespace-nowrap"
                    >
                      <span>Download Resume</span>
                      <Download className="w-4 h-4 text-[var(--accent-text)]" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-xs font-mono text-[var(--text-muted)]">
                      Awaiting Resume Upload
                    </span>
                  )}
                </div>
              </div>

              {/* Signature Glowing Golden-Amber 3D PDF Document Graphic */}
              <div className="shrink-0 flex items-center justify-center">
                <div className="relative w-32 h-40 rounded-2xl bg-gradient-to-br from-[#FFB703]/22 via-[#FF9E00]/10 to-[var(--bg-card)] border-2 border-[#FF9E00]/75 shadow-[0_18px_42px_-12px_rgba(255,158,0,0.45)] flex flex-col items-center justify-center p-4">
                  <div
                    aria-hidden="true"
                    className="absolute top-0 right-0 w-8 h-8 bg-[#FF9E00]/25 border-b border-l border-[#FF9E00]/70 rounded-bl-lg"
                  />
                  <FileText className="w-8 h-8 text-[#FF9E00] mb-2" />
                  <span className="px-3 py-1 rounded-md bg-gradient-to-r from-[#FFC300] to-[#F57C00] text-[#09090B] font-display font-extrabold text-sm tracking-wider">
                    PDF
                  </span>
                  <span className="mt-2 text-[10px] font-mono text-[var(--text-muted)]">CURRICULUM VITAE</span>
                </div>
              </div>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* 6. MY LEARNING JOURNEY SECTION */}
      <section id="journey" className="dark-surface-pattern border-b border-[var(--border-subtle)]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 lg:py-20">
          <RevealBlock>
            <SectionHeadingWithLines title="Learning" accentWord="Journey" />
            <p className="text-center text-sm text-[var(--text-muted)] max-w-2xl mx-auto mt-3">
              Structured progression across undergraduate ICT coursework, programming foundations, data analytics, and
              defensive cybersecurity exploration.
            </p>
          </RevealBlock>

          <RevealBlock delayMs={80} className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {learningJourney.map((entry, idx) => {
              const isActive = activeJourneyIndex === idx;
              return (
                <article
                  key={entry.id}
                  onMouseEnter={() => setActiveJourneyIndex(idx)}
                  onClick={() => setActiveJourneyIndex(idx)}
                  className={`group cursor-pointer rounded-2xl p-6 border shadow-[var(--shadow-card)] transition-all duration-200 flex flex-col justify-between ${
                    isActive
                      ? 'bg-[var(--bg-card-active)] border-[var(--border-amber)]'
                      : 'bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[var(--border-amber)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-medium">
                      <span className={isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}>
                        {entry.category}
                      </span>
                      <span className="font-mono tabular-nums text-[var(--accent-text)] font-semibold">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <p
                      className={`mt-2 font-display text-2xl font-bold tracking-tight tabular-nums text-[var(--text-primary)] transition-opacity ${
                        isActive ? 'opacity-100' : 'opacity-65 group-hover:opacity-95'
                      }`}
                    >
                      {entry.period}
                    </p>

                    <div className="mt-3 mb-4 h-[2px] w-full bg-[var(--border-subtle)] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isActive
                            ? 'w-full bg-gradient-to-r from-[#FFC300] to-[#F57C00]'
                            : 'w-0 group-hover:w-2/3 bg-[#FF9E00]/80'
                        }`}
                      />
                    </div>

                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
                      {entry.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      {entry.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </RevealBlock>
        </div>
      </section>

      {/* 7. CONTACT ME ("Let's Connect!") & DIRECT MESSAGE SECTION */}
      <section id="contact" className="bg-[var(--bg-page)] relative overflow-x-clip transition-colors duration-300">
        {/* Diagonal Orange Corner Accent Matching Reference Contact Band */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute top-0 left-0 w-36 h-36 bg-gradient-to-br from-[#FF9E00]/80 to-[#F57C00]/20 pointer-events-none"
          style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
        />

        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 lg:py-24 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: "Let's Connect!" + Social Icons + Contact Info */}
            <RevealBlock className="lg:col-span-5 space-y-6">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-text)] mb-2">
                  <Mail className="w-4 h-4" />
                  <span>Contact Me</span>
                </p>
                <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                  Let&apos;s <span className="text-[#FF9E00]">Connect!</span>
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                  Open to cybersecurity learning opportunities, collaborative academic projects, internships, and
                  technology discussions.
                </p>
              </div>

              <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-6 space-y-4 shadow-[var(--shadow-card)]">
                <div>
                  <p className="text-xs font-mono text-[var(--text-muted)]">Name</p>
                  <p className="text-base font-semibold text-[var(--text-primary)] mt-0.5">{profile.name}</p>
                </div>
                <div>
                  <p className="text-xs font-mono text-[var(--text-muted)]">Email</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-base font-medium text-[var(--accent-text)] hover:underline break-all"
                  >
                    {profile.email}
                  </a>
                </div>
                {safeLinkedin && (
                  <div>
                    <p className="text-xs font-mono text-[var(--text-muted)]">LinkedIn</p>
                    <a
                      href={safeLinkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[var(--text-body)] hover:text-[var(--accent-text)] hover:underline break-all"
                    >
                      {safeLinkedin}
                    </a>
                  </div>
                )}
                {safeGithub && (
                  <div>
                    <p className="text-xs font-mono text-[var(--text-muted)]">GitHub</p>
                    <a
                      href={safeGithub}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[var(--text-body)] hover:text-[var(--accent-text)] hover:underline break-all"
                    >
                      {safeGithub}
                    </a>
                  </div>
                )}
              </div>

              {/* Circular Social Icons Matching Reference */}
              <div className="flex flex-wrap items-center gap-3">
                {safeLinkedin && (
                  <a
                    href={safeLinkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border-amber)] hover:bg-gradient-to-br hover:from-[#FFC300] hover:to-[#F57C00] hover:text-[#09090B] text-[var(--text-primary)] flex items-center justify-center amber-shine-btn"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
                {safeGithub && (
                  <a
                    href={safeGithub}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border-amber)] hover:bg-gradient-to-br hover:from-[#FFC300] hover:to-[#F57C00] hover:text-[#09090B] text-[var(--text-primary)] flex items-center justify-center amber-shine-btn"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                <a
                  href={`mailto:${profile.email}`}
                  aria-label="Email"
                  className="w-10 h-10 rounded-full bg-[var(--bg-card)] border border-[var(--border-amber)] hover:bg-gradient-to-br hover:from-[#FFC300] hover:to-[#F57C00] hover:text-[#09090B] text-[var(--text-primary)] flex items-center justify-center amber-shine-btn"
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>
            </RevealBlock>

            {/* Right Column: Direct Message Form */}
            <RevealBlock
              delayMs={90}
              className="lg:col-span-7 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-3xl p-7 sm:p-10 shadow-[var(--shadow-card)]"
            >
              <h3 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                Send <span className="text-[#FF9E00]">Message</span>
              </h3>
              <p className="text-sm text-[var(--text-muted)] mt-1 mb-6">
                Send a message directly to {profile.name}&apos;s private portfolio inbox.
              </p>

              <form
                name="contact"
                method="POST"
                data-netlify="true"
                netlify-honeypot="bot-field"
                onSubmit={handleSendMessage}
                className="space-y-4"
              >
                <input type="hidden" name="form-name" value="contact" />
                <input type="hidden" name="bot-field" />
                {contactFeedback && (
                  <div
                    role="status"
                    className={`p-3.5 rounded-xl text-sm font-medium border ${
                      contactFeedback.type === 'success'
                        ? 'bg-[var(--alert-success-bg)] border-[var(--alert-success-border)] text-[var(--alert-success-text)]'
                        : 'bg-[var(--alert-error-bg)] border-[var(--alert-error-border)] text-[var(--alert-error-text)]'
                    }`}
                  >
                    {contactFeedback.text}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-[var(--text-body)] mb-1.5">
                      Name
                    </label>
                    <input
                      id="contact-name"
                      name="sender_name"
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      required
                      maxLength={100}
                      placeholder="Your full name"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[#FF9E00] transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-[var(--text-body)] mb-1.5">
                      Email
                    </label>
                    <input
                      id="contact-email"
                      name="sender_email"
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      required
                      maxLength={160}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl text-sm bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[#FF9E00] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-semibold text-[var(--text-body)] mb-1.5">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                    maxLength={160}
                    placeholder="Project collaboration, internship, or inquiry"
                    className="w-full px-4 py-2.5 rounded-xl text-sm bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[#FF9E00] transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-semibold text-[var(--text-body)] mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    name="body"
                    rows={5}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    required
                    maxLength={4000}
                    placeholder="Write your message here..."
                    className="w-full px-4 py-2.5 rounded-xl text-sm bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-subtle)] focus:outline-none focus:border-[#FF9E00] transition-colors resize-y"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full amber-gradient-btn text-sm font-semibold amber-glow-shadow disabled:opacity-60 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{sending ? 'Sending...' : 'Send Message'}</span>
                </button>
              </form>
            </RevealBlock>
          </div>
        </div>
      </section>

      {/* 8. FOOTER */}
      <footer className="bg-[var(--bg-footer)] text-[var(--text-secondary)] border-t border-[var(--border-subtle)] transition-colors duration-300">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-7 border-b border-[var(--border-subtle)]">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-lg bg-[var(--accent-soft)] border border-[var(--border-amber)] text-[var(--accent-text)] flex items-center justify-center shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
              </span>
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                  {profile.name}
                </p>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">{profile.footer_tagline}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-medium">
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-1.5 text-[var(--text-body)] hover:text-[var(--accent-text)] transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Email</span>
              </a>
              {safeLinkedin && (
                <a
                  href={safeLinkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--text-body)] hover:text-[var(--accent-text)] transition-colors"
                >
                  <Linkedin className="w-4 h-4" />
                  <span>LinkedIn</span>
                </a>
              )}
              {safeGithub && (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[var(--text-body)] hover:text-[var(--accent-text)] transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>GitHub</span>
                </a>
              )}
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[var(--border-amber)] hover:bg-gradient-to-r hover:from-[#FFC300] hover:to-[#FF9E00] text-[var(--text-primary)] hover:text-[#09090B] amber-shine-btn cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
                <span>Back to Top</span>
              </button>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
            <span>Copyright © 2026 {profile.name}</span>
            <span className="text-[var(--accent-text)] font-medium">
              Cyber Security · Technology · Programming · Innovation
            </span>
          </div>
        </div>
      </footer>

      {/* PROJECT DETAIL MODAL */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/9] w-full bg-[var(--bg-card-elevated)] overflow-hidden relative">
              <ImageWithFallback
                src={selectedProject.image_url}
                alt={selectedProject.title}
                fallbackTitle={selectedProject.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="Close project details"
                onClick={() => setSelectedProject(null)}
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-[var(--bg-card)]/90 border border-[var(--border-strong)] text-[var(--text-primary)] flex items-center justify-center hover:bg-[#FF9E00] hover:text-[#09090B] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-7 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-3 text-xs font-mono">
                <span className="text-[var(--accent-text)] font-semibold">
                  Project {selectedProject.project_number}
                </span>
                {Boolean(selectedProject.is_sample) && (
                  <span className="text-[var(--text-muted)]">Sample / Editable Portfolio Entry</span>
                )}
              </div>

              <h3 id="project-modal-title" className="font-display text-3xl font-bold text-[var(--text-primary)]">
                {selectedProject.title}
              </h3>

              <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
                {selectedProject.description}
              </p>

              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <p className="text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Technologies Used
                </p>
                <div className="flex items-center gap-2 text-sm font-medium text-[var(--accent-text)]">
                  <Code2 className="w-4 h-4 shrink-0" />
                  <span>
                    {selectedProject.technologies
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
                {safeExternalUrl(selectedProject.github_url) ? (
                  <a
                    href={safeExternalUrl(selectedProject.github_url)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full amber-gradient-btn text-xs font-semibold"
                  >
                    <Github className="w-4 h-4" />
                    <span>Open GitHub Repository</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">
                    Repository link has not been attached yet.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-5 py-2.5 rounded-full border border-[var(--border-strong)] hover:bg-[var(--bg-hover-row)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CERTIFICATE LIGHTBOX MODAL */}
      {selectedCertificate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedCertificate(null)}
        >
          <div
            className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-4">
              <div>
                <h3 id="cert-modal-title" className="text-lg font-bold text-[var(--text-primary)]">
                  {selectedCertificate.title}
                </h3>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {selectedCertificate.issuer} ·{' '}
                  <span className="text-[var(--accent-text)] font-mono">{selectedCertificate.issue_date}</span>
                </p>
              </div>
              <button
                type="button"
                aria-label="Close certificate preview"
                onClick={() => setSelectedCertificate(null)}
                className="w-10 h-10 rounded-full bg-[var(--bg-chip)] text-[var(--text-primary)] flex items-center justify-center hover:bg-[#FF9E00] hover:text-[#09090B] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 bg-[var(--bg-page)] flex-1 overflow-auto min-h-[360px] flex items-center justify-center">
              {selectedCertificate.file_type === 'image' ? (
                <ImageWithFallback
                  src={selectedCertificate.file_url}
                  alt={selectedCertificate.title}
                  fallbackTitle={selectedCertificate.title}
                  className="max-h-[65vh] w-auto object-contain rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]"
                />
              ) : (
                <iframe
                  title={selectedCertificate.title}
                  src={selectedCertificate.file_url}
                  className="w-full h-[65vh] rounded-xl border border-[var(--border-subtle)] bg-white"
                />
              )}
            </div>

            <div className="p-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
              <a
                href={selectedCertificate.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--accent-text)] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Document in New Tab</span>
              </a>
              <button
                type="button"
                onClick={() => setSelectedCertificate(null)}
                className="px-5 py-2 rounded-full amber-gradient-btn text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
