import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router';
import {
  X,
  MapPin,
  GraduationCap,
  Cpu,
  ExternalLink,
  ArrowUpRight,
  Copy,
  Check,
  FileText,
  Compass,
  Sparkles,
} from 'lucide-react';
import { PORTFOLIO_PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolioData';
import { useWorldStore } from '../store/useWorldStore';
import { ProjectVisual } from './ProjectVisual';
import { soundEngine } from '../audio/soundEngine';

export function LocationPanel() {
  const selectedId = useWorldStore((s) => s.selectedLocationId);
  const previewSlug = useWorldStore((s) => s.previewProjectSlug);
  const caseStudySlug = useWorldStore((s) => s.caseStudySlug);
  const closePanels = useWorldStore((s) => s.closePanels);
  const openCaseStudy = useWorldStore((s) => s.openCaseStudy);
  const setMode = useWorldStore((s) => s.setMode);
  const navigate = useNavigate();

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  // If full case study modal is open, hide compact preview panel
  if (!selectedId || caseStudySlug) return null;

  const project = previewSlug ? PROJECTS.find((p) => p.slug === previewSlug) : null;

  const handleCopyEmail = () => {
    if (!PORTFOLIO_PROFILE.links.email) return;
    navigator.clipboard.writeText(PORTFOLIO_PROFILE.links.email).then(() => {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    });
  };

  return (
    <AnimatePresence>
      <motion.aside
        key={selectedId}
        initial={{ opacity: 0, x: 24, y: 8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="hud-surface custom-scroll fixed bottom-24 left-3 right-3 z-30 max-h-[62vh] overflow-y-auto rounded-3xl p-5 sm:bottom-auto sm:left-auto sm:right-5 sm:top-20 sm:max-h-[74vh] sm:w-[400px]"
        aria-label="Destination Details"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D88561]">
              {project ? project.category : selectedId.replace('-', ' ')}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              closePanels();
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#202B35]/6 text-[#202B35] transition hover:bg-[#202B35]/12"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* PROJECT PREVIEW */}
        {project && (
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#202B35]">{project.title}</h2>
              <p className="font-mono-tech mt-1 text-[11px] text-[#737C84]">
                {project.buildingName} • {project.status}
              </p>
            </div>

            <ProjectVisual project={project} />

            <p className="text-sm leading-relaxed text-[#202B35]/85">{project.shortSummary}</p>

            <div className="flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono-tech rounded-full border border-[#202B35]/10 bg-[#F4ECD8]/65 px-2.5 py-0.5 text-[11px] text-[#202B35]"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  openCaseStudy(project.slug);
                  navigate(`/project/${project.slug}`);
                }}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#477CF6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#356ae4]"
              >
                <span>Open Full Case Study</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#202B35]/15 bg-white px-4 py-2.5 text-xs font-semibold text-[#202B35] transition hover:bg-[#F4ECD8]/60"
                >
                  <span>Live Site</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* MY HOME — ABOUT ME */}
        {selectedId === 'my-home' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#202B35]">
              Every Journey Starts Somewhere.
            </h2>

            <div className="flex items-center gap-3.5 rounded-2xl border border-[#202B35]/8 bg-[#F4ECD8]/55 p-3">
              {!photoError ? (
                <img
                  src={PORTFOLIO_PROFILE.links.photoPath}
                  alt={PORTFOLIO_PROFILE.name}
                  onError={() => setPhotoError(true)}
                  className="h-16 w-16 rounded-2xl object-cover object-top shadow-sm"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#202B35] text-lg font-bold text-[#FFFDF5]">
                  FA
                </div>
              )}
              <div>
                <p className="font-display text-base font-bold text-[#202B35]">{PORTFOLIO_PROFILE.name}</p>
                <p className="text-xs text-[#202B35]/75">{PORTFOLIO_PROFILE.role}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#D88561]">
                  <MapPin className="h-3 w-3" />
                  {PORTFOLIO_PROFILE.location}
                </p>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#202B35]/85">{PORTFOLIO_PROFILE.introduction}</p>
            <p className="text-xs leading-relaxed text-[#202B35]/75">{PORTFOLIO_PROFILE.background}</p>

            <div>
              <p className="font-mono-tech mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#737C84]">
                Professional Interests
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PORTFOLIO_PROFILE.interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-full border border-[#202B35]/10 bg-white px-2.5 py-1 text-[11px] font-medium text-[#202B35]"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* THEEM COLLEGE — EDUCATION */}
        {selectedId === 'theem-college' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#49795D]">
              <GraduationCap className="h-5 w-5" />
              <h2 className="font-display text-2xl font-bold text-[#202B35]">
                Where Curiosity Became Knowledge.
              </h2>
            </div>

            <div className="rounded-2xl border border-[#49795D]/20 bg-[#E2F0E6]/45 p-3.5">
              <p className="font-display text-sm font-bold text-[#202B35]">
                {PORTFOLIO_PROFILE.education.degree}
              </p>
              <p className="text-xs font-medium text-[#202B35]/80">
                {PORTFOLIO_PROFILE.education.major}
              </p>
              <p className="mt-1 text-xs text-[#202B35]/70">
                {PORTFOLIO_PROFILE.education.college} • {PORTFOLIO_PROFILE.education.university}
              </p>
              <div className="mt-2.5 flex gap-2">
                <span className="font-mono-tech rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#202B35]">
                  Class of {PORTFOLIO_PROFILE.education.graduationYear}
                </span>
                <span className="font-mono-tech rounded-full bg-[#49795D] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  CGPA: {PORTFOLIO_PROFILE.education.cgpa}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 border-l-2 border-[#49795D]/30 pl-3.5">
              {PORTFOLIO_PROFILE.education.timeline.map((item) => (
                <div key={item.title} className="relative">
                  <span className="absolute -left-[19px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#49795D]" />
                  <span className="font-mono-tech text-[10px] font-semibold text-[#49795D]">
                    {item.period}
                  </span>
                  <p className="font-display text-sm font-bold text-[#202B35]">{item.title}</p>
                  <p className="text-[11px] font-medium text-[#737C84]">{item.institution}</p>
                  <p className="mt-0.5 text-xs text-[#202B35]/80">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COMPUTER LAB — SKILLS */}
        {selectedId === 'computer-lab' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#477CF6]">
              <Cpu className="h-5 w-5" />
              <h2 className="font-display text-2xl font-bold text-[#202B35]">
                Technical Skills & Stack
              </h2>
            </div>

            <div className="space-y-3">
              {SKILL_GROUPS.map((group) => (
                <div
                  key={group.category}
                  className="rounded-2xl border border-[#202B35]/8 bg-white/80 p-3"
                >
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-[#202B35]">
                    {group.category}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill.name}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#202B35]/10 bg-[#FFFDF5] px-2.5 py-1 text-[11px] font-medium text-[#202B35]"
                      >
                        <span>{skill.name}</span>
                        <span className="font-mono-tech rounded bg-[#477CF6]/10 px-1.5 py-0.2 text-[9px] text-[#477CF6]">
                          {skill.level}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FUTURE OFFICE — CAREER ASPIRATIONS */}
        {selectedId === 'future-office' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-[#477CF6]">
              <Compass className="h-5 w-5" />
              <h2 className="font-display text-2xl font-bold text-[#202B35]">
                The Journey Continues.
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[#202B35]/85">
              Graduating in 2027, I am excited to join engineering teams where intelligent software,
              polished product craft, and security-by-design converge.
            </p>
            <div className="space-y-2">
              {PORTFOLIO_PROFILE.careerGoals.map((goal) => (
                <div
                  key={goal}
                  className="flex items-center gap-2.5 rounded-xl border border-[#202B35]/10 bg-white/85 px-3 py-2.5 text-xs font-semibold text-[#202B35]"
                >
                  <Sparkles className="h-4 w-4 shrink-0 text-[#477CF6]" />
                  <span>{goal}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTACT TOWER */}
        {selectedId === 'contact-tower' && (
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#202B35]">
              Let&apos;s Build Something Together.
            </h2>
            <p className="text-sm text-[#202B35]/80">
              Open to software engineering, AI/ML, frontend, and cybersecurity opportunities.
            </p>

            <div className="space-y-2.5">
              <a
                href={PORTFOLIO_PROFILE.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="flex min-h-[44px] items-center justify-between rounded-2xl bg-[#477CF6] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#356ae4]"
              >
                <span>LinkedIn — /in/faizahmadfaiz</span>
                <ExternalLink className="h-4 w-4" />
              </a>

              {PORTFOLIO_PROFILE.links.email ? (
                <div className="flex gap-2">
                  <a
                    href={`mailto:${PORTFOLIO_PROFILE.links.email}`}
                    className="flex min-h-[44px] flex-1 items-center justify-between rounded-2xl border border-[#202B35]/12 bg-white px-4 py-2.5 text-xs font-semibold text-[#202B35] transition hover:bg-[#F4ECD8]/60"
                  >
                    <span className="truncate">{PORTFOLIO_PROFILE.links.email}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="flex min-h-[44px] items-center justify-center rounded-2xl border border-[#202B35]/12 bg-white px-3.5 text-xs font-semibold text-[#202B35] transition hover:bg-[#F4ECD8]/60"
                    aria-label="Copy email address"
                    title="Copy email"
                  >
                    {copiedEmail ? <Check className="h-4 w-4 text-[#49795D]" /> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#202B35]/20 bg-[#F4ECD8]/45 px-3.5 py-2.5 text-[11px] text-[#202B35]/75">
                  Direct email slot ready in <code className="font-mono-tech">portfolioData.ts</code> (connect via LinkedIn above).
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setMode('recruiter');
                }}
                className="flex min-h-[44px] w-full items-center justify-between rounded-2xl border border-[#202B35]/12 bg-white px-4 py-2.5 text-xs font-semibold text-[#202B35] transition hover:bg-[#F4ECD8]/60"
              >
                <span>View Printable Resume & Recruiter Mode</span>
                <FileText className="h-4 w-4 text-[#D88561]" />
              </button>
            </div>
          </div>
        )}
      </motion.aside>
    </AnimatePresence>
  );
}
