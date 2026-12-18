import { useState } from 'react';
import { useNavigate } from 'react-router';
import {
  Globe,
  ExternalLink,
  ArrowUpRight,
  GraduationCap,
  MapPin,
  Printer,
  Copy,
  Check,
  Award,
  Layers,
} from 'lucide-react';
import { PORTFOLIO_PROFILE, PROJECTS, SKILL_GROUPS } from '../data/portfolioData';
import { useWorldStore } from '../store/useWorldStore';
import { ProjectVisual } from './ProjectVisual';
import { soundEngine } from '../audio/soundEngine';

export function RecruiterView({ isFallback = false }: { isFallback?: boolean }) {
  const mode = useWorldStore((s) => s.mode);
  const setMode = useWorldStore((s) => s.setMode);
  const openCaseStudy = useWorldStore((s) => s.openCaseStudy);
  const navigate = useNavigate();

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [photoError, setPhotoError] = useState(false);

  if (!isFallback && mode !== 'recruiter') return null;

  const handleCopyEmail = () => {
    if (!PORTFOLIO_PROFILE.links.email) return;
    navigator.clipboard.writeText(PORTFOLIO_PROFILE.links.email).then(() => {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    });
  };

  return (
    <div className="custom-scroll fixed inset-0 z-40 overflow-y-auto bg-[#FFFDF5] text-[#202B35]">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-10 border-b border-[#202B35]/10 bg-[#FFFDF5]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display flex h-9 w-9 items-center justify-center rounded-xl bg-[#202B35] text-sm font-extrabold text-[#FFFDF5]">
              FA
            </span>
            <div>
              <p className="font-display text-sm font-bold leading-tight">{PORTFOLIO_PROFILE.name}</p>
              <p className="font-mono-tech text-[10px] text-[#737C84]">{PORTFOLIO_PROFILE.role}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={PORTFOLIO_PROFILE.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="hidden min-h-[40px] items-center gap-1.5 rounded-full border border-[#202B35]/15 bg-white px-4 py-2 text-xs font-semibold text-[#202B35] hover:bg-[#F4ECD8]/50 sm:inline-flex"
            >
              <span>LinkedIn</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#202B35]/15 bg-white px-4 py-2 text-xs font-semibold text-[#202B35] hover:bg-[#F4ECD8]/50 print:hidden"
            >
              <Printer className="h-3.5 w-3.5 text-[#D88561]" />
              <span>Print / Save Resume</span>
            </button>

            {!isFallback && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setMode('explore');
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#477CF6] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#356ae4] print:hidden"
              >
                <Globe className="h-3.5 w-3.5" />
                <span>Back to 3D World</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-12 px-5 py-10 sm:px-8 sm:py-14">
        {/* HERO INTRODUCTION */}
        <section className="grid items-center gap-8 rounded-3xl border border-[#202B35]/10 bg-[#F4ECD8]/45 p-6 sm:grid-cols-[1fr_auto] sm:p-10">
          <div>
            <span className="font-mono-tech inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#D88561]">
              <MapPin className="h-3.5 w-3.5" />
              {PORTFOLIO_PROFILE.location}
            </span>
            <h1 className="font-display mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {PORTFOLIO_PROFILE.name}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#202B35]/85">
              {PORTFOLIO_PROFILE.introduction}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {PORTFOLIO_PROFILE.interests.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-[#202B35]/10 bg-white px-3 py-1 text-xs font-medium text-[#202B35]"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            {!photoError ? (
              <img
                src={PORTFOLIO_PROFILE.links.photoPath}
                alt={PORTFOLIO_PROFILE.name}
                onError={() => setPhotoError(true)}
                className="h-32 w-32 rounded-3xl object-cover object-top shadow-md"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-3xl bg-[#202B35] text-3xl font-extrabold text-[#FFFDF5] shadow-md">
                FA
              </div>
            )}
          </div>
        </section>

        {/* FEATURED PROJECTS */}
        <section>
          <div className="mb-6 flex items-end justify-between">
            <div>
              <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#477CF6]">
                Selected Work
              </span>
              <h2 className="font-display mt-1 text-2xl font-bold">Featured Projects</h2>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {PROJECTS.map((project) => (
              <article
                key={project.slug}
                className="flex flex-col justify-between rounded-3xl border border-[#202B35]/10 bg-white p-5 shadow-xs transition hover:shadow-md"
              >
                <div>
                  <ProjectVisual project={project} />
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] font-semibold text-[#477CF6]">
                      {project.category}
                    </span>
                    <span className="font-mono-tech text-[10px] text-[#737C84]">
                      {project.status}
                    </span>
                  </div>
                  <h3 className="font-display mt-1 text-xl font-bold">{project.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#202B35]/80">
                    {project.shortSummary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-tech rounded-full bg-[#F4ECD8]/65 px-2.5 py-0.5 text-[10px] text-[#202B35]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-[#202B35]/8 pt-4 print:hidden">
                  <button
                    type="button"
                    onClick={() => {
                      openCaseStudy(project.slug);
                      navigate(`/project/${project.slug}`);
                    }}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#202B35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#314150]"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#202B35]/15 px-4 py-2 text-xs font-semibold text-[#202B35] hover:bg-[#F4ECD8]/60"
                    >
                      <span>Live</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* TECHNICAL SKILLS */}
        <section>
          <span className="font-mono-tech text-xs font-semibold uppercase tracking-[0.2em] text-[#49795D]">
            Capabilities
          </span>
          <h2 className="font-display mt-1 text-2xl font-bold">Technical Skills</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.category}
                className="rounded-2xl border border-[#202B35]/10 bg-white p-4"
              >
                <h3 className="font-display flex items-center gap-2 text-sm font-bold">
                  <Layers className="h-4 w-4 text-[#477CF6]" />
                  {group.category}
                </h3>
                <p className="mt-1 text-xs text-[#737C84]">{group.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {group.items.map((item) => (
                    <span
                      key={item.name}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#202B35]/10 bg-[#FFFDF5] px-2.5 py-1 text-xs font-medium"
                    >
                      <span>{item.name}</span>
                      <span className="font-mono-tech text-[10px] text-[#477CF6]">
                        {item.level}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* EDUCATION & HACKATHONS */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#202B35]/10 bg-white p-6">
            <h2 className="font-display flex items-center gap-2 text-xl font-bold">
              <GraduationCap className="h-5 w-5 text-[#49795D]" />
              Education
            </h2>
            <p className="mt-3 font-semibold text-[#202B35]">{PORTFOLIO_PROFILE.education.degree}</p>
            <p className="text-sm text-[#202B35]/80">{PORTFOLIO_PROFILE.education.major}</p>
            <p className="mt-1 text-xs text-[#737C84]">
              {PORTFOLIO_PROFILE.education.college} • {PORTFOLIO_PROFILE.education.university}
            </p>
            <div className="mt-3 flex gap-2">
              <span className="font-mono-tech rounded-full bg-[#F4ECD8] px-3 py-1 text-xs font-semibold">
                Graduating {PORTFOLIO_PROFILE.education.graduationYear}
              </span>
              <span className="font-mono-tech rounded-full bg-[#49795D] px-3 py-1 text-xs font-semibold text-white">
                CGPA: {PORTFOLIO_PROFILE.education.cgpa}
              </span>
            </div>
          </div>

          <div className="rounded-3xl border border-[#202B35]/10 bg-white p-6">
            <h2 className="font-display flex items-center gap-2 text-xl font-bold">
              <Award className="h-5 w-5 text-[#D88561]" />
              Hackathons & Contact
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#202B35]/80">
              Participated in Smart India Hackathon with team leadership and collaborative prototype
              engineering (MahaAI). Actively seeking Software, AI/ML, and Cybersecurity engineering roles.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={PORTFOLIO_PROFILE.links.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#477CF6] px-4 py-2 text-xs font-semibold text-white"
              >
                <span>Connect on LinkedIn</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              {PORTFOLIO_PROFILE.links.email && (
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`mailto:${PORTFOLIO_PROFILE.links.email}`}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#202B35]/15 px-4 py-2 text-xs font-semibold hover:bg-[#F4ECD8]/60"
                  >
                    <span>{PORTFOLIO_PROFILE.links.email}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#202B35]/15 px-3.5 py-2 text-xs font-semibold hover:bg-[#F4ECD8]/60"
                    title="Copy email"
                  >
                    {copiedEmail ? <Check className="h-3.5 w-3.5 text-[#49795D]" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
