import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { X, ExternalLink, Github, ArrowLeft, Layers, CheckCircle2, Lightbulb, AlertCircle } from 'lucide-react';
import { PROJECTS } from '../data/portfolioData';
import { useWorldStore } from '../store/useWorldStore';
import { ProjectVisual } from './ProjectVisual';
import { soundEngine } from '../audio/soundEngine';

export function CaseStudyModal() {
  const caseStudySlug = useWorldStore((s) => s.caseStudySlug);
  const openCaseStudy = useWorldStore((s) => s.openCaseStudy);
  const closePanels = useWorldStore((s) => s.closePanels);
  const mode = useWorldStore((s) => s.mode);
  const navigate = useNavigate();

  if (!caseStudySlug) return null;
  const project = PROJECTS.find((p) => p.slug === caseStudySlug);
  if (!project) return null;

  const handleClose = () => {
    soundEngine.playUiClick();
    openCaseStudy(null);
    if (mode !== 'recruiter') {
      closePanels();
    }
    navigate('/');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#202B35]/55 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} Case Study`}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="custom-scroll relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#202B35]/10 bg-[#FFFDF5] p-5 shadow-2xl sm:p-8"
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#202B35]/10 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono-tech rounded-full bg-[#477CF6]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#477CF6]">
                {project.category}
              </span>
              <span className="font-mono-tech rounded-full bg-[#F4ECD8] px-2.5 py-0.5 text-[11px] text-[#202B35]">
                {project.status}
              </span>
            </div>
            <h1 className="font-display mt-2 text-2xl font-extrabold text-[#202B35] sm:text-3xl">
              {project.title}
            </h1>
            <p className="mt-1 text-xs font-medium text-[#737C84]">
              {project.buildingName} • Contribution: {project.contribution}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#202B35]/8 text-[#202B35] transition hover:bg-[#202B35]/15"
            aria-label="Close case study"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ProjectVisual project={project} />

        <div className="mt-6 space-y-6 text-sm text-[#202B35]/85">
          <div className="grid gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-[#202B35]/10 bg-white p-4">
              <h2 className="font-display mb-1.5 flex items-center gap-2 text-sm font-bold text-[#202B35]">
                <AlertCircle className="h-4 w-4 text-[#D88561]" />
                Problem Statement
              </h2>
              <p className="text-xs leading-relaxed">{project.problemStatement}</p>
            </section>

            <section className="rounded-2xl border border-[#202B35]/10 bg-white p-4">
              <h2 className="font-display mb-1.5 flex items-center gap-2 text-sm font-bold text-[#202B35]">
                <Lightbulb className="h-4 w-4 text-[#477CF6]" />
                Proposed Solution
              </h2>
              <p className="text-xs leading-relaxed">{project.proposedSolution}</p>
            </section>
          </div>

          <section>
            <h2 className="font-display mb-2 flex items-center gap-2 text-sm font-bold text-[#202B35]">
              <Layers className="h-4 w-4 text-[#477CF6]" />
              System Architecture & Flow
            </h2>
            <ul className="space-y-1.5 rounded-2xl border border-[#202B35]/10 bg-white p-4 text-xs">
              {project.architecture.map((step) => (
                <li key={step} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#477CF6]" />
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid gap-4 sm:grid-cols-2">
            <section>
              <h2 className="font-display mb-2 text-sm font-bold text-[#202B35]">Key Features</h2>
              <ul className="space-y-1.5 text-xs">
                {project.keyFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#49795D]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="font-display mb-2 text-sm font-bold text-[#202B35]">
                Challenges & Learning Outcomes
              </h2>
              <ul className="space-y-1.5 text-xs">
                {project.challenges.map((c) => (
                  <li key={c} className="rounded-lg bg-[#F4ECD8]/55 px-2.5 py-1.5">
                    {c}
                  </li>
                ))}
                {project.learningOutcomes.map((l) => (
                  <li key={l} className="rounded-lg bg-[#DDEFF7]/65 px-2.5 py-1.5">
                    {l}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div>
            <h2 className="font-display mb-2 text-sm font-bold text-[#202B35]">Technology Stack</h2>
            <div className="flex flex-wrap gap-1.5">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="font-mono-tech rounded-full border border-[#202B35]/12 bg-white px-3 py-1 text-xs font-medium text-[#202B35]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#202B35]/10 pt-4">
            <button
              type="button"
              onClick={handleClose}
              className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#202B35]/15 bg-white px-4 py-2 text-xs font-semibold text-[#202B35] hover:bg-[#F4ECD8]/60"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return to {mode === 'recruiter' ? 'Work View' : '3D World'}</span>
            </button>

            <div className="flex flex-wrap gap-2">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#202B35]/15 bg-white px-4 py-2 text-xs font-semibold text-[#202B35]"
                >
                  <Github className="h-4 w-4" />
                  <span>Source</span>
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#477CF6] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#356ae4]"
                >
                  <span>Visit Live Website</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
