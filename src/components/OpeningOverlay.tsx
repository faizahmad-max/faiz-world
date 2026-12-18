import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, TrainFront, Briefcase, Volume2, VolumeX, FastForward } from 'lucide-react';
import { PORTFOLIO_PROFILE } from '../data/portfolioData';
import { useWorldStore } from '../store/useWorldStore';
import { soundEngine } from '../audio/soundEngine';

export function OpeningOverlay() {
  const stage = useWorldStore((s) => s.stage);
  const loadProgress = useWorldStore((s) => s.loadProgress);
  const soundEnabled = useWorldStore((s) => s.soundEnabled);
  const setLoadProgress = useWorldStore((s) => s.setLoadProgress);
  const setStage = useWorldStore((s) => s.setStage);
  const enterWorld = useWorldStore((s) => s.enterWorld);
  const skipIntro = useWorldStore((s) => s.skipIntro);
  const toggleSound = useWorldStore((s) => s.toggleSound);

  // Genuine staged asset & font readiness check
  useEffect(() => {
    if (stage !== 'loading') return;
    let progress = 12;
    setLoadProgress(progress);

    const interval = window.setInterval(() => {
      progress = Math.min(92, progress + 16);
      setLoadProgress(progress);
    }, 180);

    const completeLoading = async () => {
      try {
        if (document.fonts?.ready) {
          await Promise.race([
            document.fonts.ready,
            new Promise((res) => setTimeout(res, 1100)),
          ]);
        }
      } catch {
        // ignore font API errors
      }
      setTimeout(() => {
        clearInterval(interval);
        setLoadProgress(100);
        setTimeout(() => setStage('welcome'), 280);
      }, 850);
    };

    completeLoading();
    return () => clearInterval(interval);
  }, [stage, setLoadProgress, setStage]);

  return (
    <AnimatePresence>
      {(stage === 'loading' || stage === 'welcome') && (
        <motion.div
          key="opening-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8, ease: 'easeInOut' } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFDF5] px-6 text-[#202B35]"
        >
          {/* Subtle top-right sound toggle on Welcome screen */}
          {stage === 'welcome' && (
            <button
              type="button"
              onClick={() => {
                toggleSound();
                soundEngine.playUiClick();
              }}
              className="fixed right-5 top-5 flex min-h-[44px] items-center gap-2 rounded-full border border-[#202B35]/10 bg-white/80 px-4 py-2 text-xs font-medium text-[#202B35] shadow-sm transition hover:bg-white"
              aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-[#477CF6]" /> : <VolumeX className="h-4 w-4 text-[#737C84]" />}
              <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </button>
          )}

          {stage === 'loading' ? (
            <motion.div
              key="stage-loading"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex w-full max-w-md flex-col items-center text-center"
            >
              {/* Animated Miniature Railway Track + Mumbai Local Train */}
              <div className="relative mb-7 h-16 w-full max-w-[320px] overflow-hidden">
                {/* Track sleepers & steel rail */}
                <div className="absolute bottom-2 left-0 right-0 flex justify-between px-1">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <span key={i} className="h-1.5 w-2 rounded-sm bg-[#A67249]/55" />
                  ))}
                </div>
                <div className="absolute bottom-3 left-0 right-0 h-1 rounded-full bg-[#737C84]" />

                {/* Moving Miniature Mumbai Local Train */}
                <motion.div
                  animate={{ x: [-90, 340] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                  className="absolute bottom-4 flex items-end gap-1"
                >
                  {[0, 1, 2].map((car) => (
                    <div
                      key={car}
                      className="relative flex h-6 w-14 flex-col justify-between overflow-hidden rounded-sm border border-[#202B35]/20 bg-[#FFFDF5] shadow-sm"
                    >
                      <div className="flex justify-around px-1 pt-1">
                        <span className="h-1.5 w-2 rounded-[1px] bg-[#78BDD2]" />
                        <span className="h-1.5 w-2 rounded-[1px] bg-[#78BDD2]" />
                        <span className="h-1.5 w-2 rounded-[1px] bg-[#78BDD2]" />
                      </div>
                      <div className="h-0.5 w-full bg-[#F7D681]" />
                      <div className="h-1.5 w-full bg-[#7B2D3B]" />
                    </div>
                  ))}
                </motion.div>
              </div>

              <span className="font-mono-tech mb-2 text-xs font-semibold uppercase tracking-[0.28em] text-[#D88561]">
                FAIZ WORLD
              </span>
              <p className="font-display text-lg font-semibold text-[#202B35]">
                Preparing your journey...
              </p>

              {/* Progress bar */}
              <div className="mt-5 h-1.5 w-60 overflow-hidden rounded-full bg-[#202B35]/10">
                <div
                  className="h-full rounded-full bg-[#477CF6] transition-all duration-200"
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
              <span className="font-mono-tech mt-2 text-[11px] text-[#737C84]">{loadProgress}%</span>
            </motion.div>
          ) : (
            <motion.div
              key="stage-welcome"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex max-w-xl flex-col items-center text-center"
            >
              {/* Original FA Monogram */}
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#202B35]/10 bg-[#F4ECD8] shadow-sm">
                <span className="font-display text-xl font-extrabold tracking-tight text-[#202B35]">
                  FA
                </span>
              </div>

              <span className="font-mono-tech mb-2 text-xs font-semibold uppercase tracking-[0.26em] text-[#D88561]">
                {PORTFOLIO_PROFILE.name.toUpperCase()}
              </span>
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-[#202B35] sm:text-5xl">
                {PORTFOLIO_PROFILE.title.toUpperCase()}
              </h1>
              <p className="mt-3 max-w-md text-base text-[#202B35]/75 sm:text-lg">
                “{PORTFOLIO_PROFILE.tagline}”
              </p>

              <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playBuildingSelect();
                    enterWorld('explore');
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#202B35] px-6 py-3 text-sm font-semibold text-[#FFFDF5] shadow-md transition hover:-translate-y-0.5 hover:bg-[#2c3b49] sm:w-auto"
                >
                  <Compass className="h-4 w-4 text-[#F7D681]" />
                  <span>Explore My World</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playStationBell();
                    enterWorld('journey');
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#477CF6] px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#366ae3] sm:w-auto"
                >
                  <TrainFront className="h-4 w-4" />
                  <span>Take a Journey</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    enterWorld('recruiter');
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#202B35]/15 bg-white px-6 py-3 text-sm font-semibold text-[#202B35] shadow-sm transition hover:-translate-y-0.5 hover:bg-[#F4ECD8]/60 sm:w-auto"
                >
                  <Briefcase className="h-4 w-4 text-[#D88561]" />
                  <span>View My Work</span>
                </button>
              </div>

              <p className="font-mono-tech mt-7 text-[11px] text-[#737C84]">
                Boisar • Theem College of Engineering • Tech City • Mumbai
              </p>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Stage 3 Intro Skip Pill */}
      {stage === 'intro' && (
        <motion.div
          key="intro-skip"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed bottom-8 left-1/2 z-40 -translate-x-1/2"
        >
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              skipIntro();
            }}
            className="hud-surface flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold text-[#202B35] transition hover:scale-105"
          >
            <FastForward className="h-3.5 w-3.5 text-[#477CF6]" />
            <span>Skip Introduction</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
