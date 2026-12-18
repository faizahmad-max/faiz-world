import { ProjectCaseStudy } from '../data/portfolioData';
import { ShieldCheck, Sparkles, Cpu, Globe, Code2, Award } from 'lucide-react';

/**
 * Handcrafted architectural & interface preview illustration for each verified project.
 * Ensures rich visual presentation without broken external screenshot dependencies.
 */
export function ProjectVisual({ project }: { project: ProjectCaseStudy }) {
  switch (project.visualTheme) {
    case 'validator':
      return (
        <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-[#202B35]/10 bg-gradient-to-br from-[#FFFDF5] via-[#FEF9C3]/60 to-[#F7D681]/40 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech rounded-full bg-[#202B35] px-2.5 py-0.5 text-[10px] text-[#FFFDF5]">
              aivalidatorr.vercel.app
            </span>
            <Sparkles className="h-4 w-4 text-[#D88561]" />
          </div>
          <div className="my-auto rounded-lg border border-[#202B35]/10 bg-white/90 p-3 shadow-sm">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#202B35]">
              <span>Startup Viability Critique</span>
              <span className="font-mono-tech text-[10px] text-[#477CF6]">No Sugarcoating</span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {['Market Risk', 'Moat Check', 'Random Spin'].map((tag) => (
                <div key={tag} className="rounded bg-[#F4ECD8]/70 px-2 py-1 text-center text-[10px] font-medium text-[#202B35]">
                  {tag}
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'startup':
      return (
        <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-[#202B35]/10 bg-gradient-to-br from-[#EEF4FF] via-[#FFFDF5] to-[#DDEFF7] p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech rounded-full bg-[#477CF6] px-2.5 py-0.5 text-[10px] text-white">
              startupscult.com
            </span>
            <Globe className="h-4 w-4 text-[#477CF6]" />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {['Active Startups Directory', 'Investor Check Sizes', 'Engineering Jobs', 'Responsive HTML/CSS/JS'].map((item) => (
              <div key={item} className="rounded-lg border border-[#477CF6]/15 bg-white/90 px-2.5 py-2 text-[10px] font-semibold text-[#202B35] shadow-xs">
                {item}
              </div>
            ))}
          </div>
        </div>
      );

    case 'cyber':
      return (
        <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-[#1E293B]/20 bg-gradient-to-br from-[#132238] via-[#1E3352] to-[#0F172A] p-4 text-[#FFFDF5]">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech rounded-full bg-[#38BDF8]/20 px-2.5 py-0.5 text-[10px] text-[#7DD3FC]">
              DEFENSIVE POSTURE PIPELINE
            </span>
            <ShieldCheck className="h-4 w-4 text-[#38BDF8]" />
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-[10px]">
            {[
              '1. PCAP Analysis',
              '2. Protocol ID',
              '3. TLS Check',
              '4. Cert Audit',
              '5. Risk Class',
              '6. Prioritised Report',
            ].map((step) => (
              <div
                key={step}
                className="font-mono-tech rounded border border-[#38BDF8]/25 bg-[#0F172A]/65 px-2 py-1.5 text-center text-[#E0F2FE]"
              >
                {step}
              </div>
            ))}
          </div>
        </div>
      );

    case 'mahaai':
      return (
        <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-[#202B35]/10 bg-gradient-to-br from-[#DDEFF7] via-[#FFFDF5] to-[#78BDD2]/35 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech rounded-full bg-[#202B35] px-2.5 py-0.5 text-[10px] text-[#FFFDF5]">
              mahaai.vercel.app
            </span>
            <Cpu className="h-4 w-4 text-[#477CF6]" />
          </div>
          <div className="rounded-lg border border-[#78BDD2]/40 bg-white/90 p-3 shadow-sm">
            <p className="text-xs font-semibold text-[#202B35]">Smart India Hackathon Prototype</p>
            <p className="mt-1 text-[11px] text-[#202B35]/70">
              Collaborative AI workflow prototype built and deployed live for rapid interactive demonstration.
            </p>
          </div>
        </div>
      );

    case 'ai-lab':
      return (
        <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-[#202B35]/10 bg-gradient-to-br from-[#F4ECD8] via-[#FFFDF5] to-[#D88561]/25 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech rounded-full bg-[#D88561] px-2.5 py-0.5 text-[10px] text-white">
              APPLIED AI & VISION LAB
            </span>
            <Code2 className="h-4 w-4 text-[#D88561]" />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-[#202B35]/10 bg-white/90 p-2.5">
              <p className="text-[11px] font-bold text-[#202B35]">AI Financial Advisor</p>
              <p className="mt-0.5 text-[10px] text-[#202B35]/70">Structured personal guidance workflows</p>
            </div>
            <div className="rounded-lg border border-[#202B35]/10 bg-white/90 p-2.5">
              <p className="text-[11px] font-bold text-[#202B35]">YOLOv8 Detection</p>
              <p className="mt-0.5 text-[10px] text-[#202B35]/70">Real-time person localisation pipeline</p>
            </div>
          </div>
        </div>
      );

    case 'hackathon':
    default:
      return (
        <div className="relative flex h-44 w-full flex-col justify-between overflow-hidden rounded-xl border border-[#202B35]/10 bg-gradient-to-br from-[#E2F0E6] via-[#FFFDF5] to-[#91BF83]/35 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech rounded-full bg-[#49795D] px-2.5 py-0.5 text-[10px] text-white">
              SMART INDIA HACKATHON
            </span>
            <Award className="h-4 w-4 text-[#49795D]" />
          </div>
          <div className="rounded-lg border border-[#49795D]/20 bg-white/90 p-3">
            <p className="text-xs font-bold text-[#202B35]">Team Leadership & Prototyping</p>
            <p className="mt-1 text-[11px] text-[#202B35]/70">
              Coordinated student engineering sprints, system design, and live stage prototypes.
            </p>
          </div>
        </div>
      );
  }
}
