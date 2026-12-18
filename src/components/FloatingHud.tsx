import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Sun,
  Sunset,
  Moon,
  Briefcase,
  Menu,
  X,
  Plus,
  Minus,
  RotateCcw,
  Maximize2,
  Minimize2,
  Map as MapIcon,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Compass,
  FastForward,
  Sparkles,
  TrainFront,
} from 'lucide-react';
import { DISTRICTS, PORTFOLIO_PROFILE, PROJECTS, SECRET_EGGS } from '../data/portfolioData';
import { useWorldStore } from '../store/useWorldStore';
import { soundEngine } from '../audio/soundEngine';

export function FloatingHud() {
  const stage = useWorldStore((s) => s.stage);
  const mode = useWorldStore((s) => s.mode);
  const lighting = useWorldStore((s) => s.lighting);
  const soundEnabled = useWorldStore((s) => s.soundEnabled);
  const ambienceMuted = useWorldStore((s) => s.ambienceMuted);
  const sfxMuted = useWorldStore((s) => s.sfxMuted);
  const activeDistrict = useWorldStore((s) => s.activeDistrict);
  const selectedLocationId = useWorldStore((s) => s.selectedLocationId);
  const previewProjectSlug = useWorldStore((s) => s.previewProjectSlug);
  const journey = useWorldStore((s) => s.journey);
  const menuOpen = useWorldStore((s) => s.menuOpen);
  const miniMapOpen = useWorldStore((s) => s.miniMapOpen);
  const secretsDiscovered = useWorldStore((s) => s.secretsDiscovered);
  const lastSecretToast = useWorldStore((s) => s.lastSecretToast);

  const cycleLighting = useWorldStore((s) => s.cycleLighting);
  const toggleSound = useWorldStore((s) => s.toggleSound);
  const setAmbienceMuted = useWorldStore((s) => s.setAmbienceMuted);
  const setSfxMuted = useWorldStore((s) => s.setSfxMuted);
  const setMode = useWorldStore((s) => s.setMode);
  const setMenuOpen = useWorldStore((s) => s.setMenuOpen);
  const setMiniMapOpen = useWorldStore((s) => s.setMiniMapOpen);
  const focusDistrict = useWorldStore((s) => s.focusDistrict);
  const selectLocation = useWorldStore((s) => s.selectLocation);
  const resetCamera = useWorldStore((s) => s.resetCamera);
  const issueCameraCommand = useWorldStore((s) => s.issueCameraCommand);
  const discoverSecret = useWorldStore((s) => s.discoverSecret);
  const startJourney = useWorldStore((s) => s.startJourney);
  const stopJourney = useWorldStore((s) => s.stopJourney);
  const nextStation = useWorldStore((s) => s.nextStation);
  const prevStation = useWorldStore((s) => s.prevStation);
  const togglePauseJourney = useWorldStore((s) => s.togglePauseJourney);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundMenuOpen, setSoundMenuOpen] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [manualDockTab, setManualDockTab] = useState<'Home' | 'Projects'>('Home');

  const activeDockTab = (() => {
    if (journey.active) return 'Journey';
    if (selectedLocationId === 'my-home') return 'About';
    if (selectedLocationId === 'theem-college') return 'Education';
    if (selectedLocationId === 'computer-lab') return 'Skills';
    if (selectedLocationId === 'contact-tower') return 'Contact';
    if (previewProjectSlug || selectedLocationId?.startsWith('building-')) return 'Projects';
    if (manualDockTab === 'Projects' && activeDistrict === 'tech-city') return 'Projects';
    return 'Home';
  })();

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!lastSecretToast) return;
    setToastVisible(true);
    const t = window.setTimeout(() => setToastVisible(false), 3200);
    return () => clearTimeout(t);
  }, [lastSecretToast]);

  if (stage !== 'exploring' || mode === 'recruiter') return null;

  const currentDistrict = DISTRICTS.find((d) => d.id === activeDistrict) ?? DISTRICTS[0];
  const currentStation = DISTRICTS[journey.stationIndex] ?? DISTRICTS[0];
  const isNight = lighting === 'night';
  const surfaceClass = isNight ? 'hud-surface-dark text-[#FFFDF5]' : 'hud-surface text-[#202B35]';

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const LightingIcon = lighting === 'day' ? Sun : lighting === 'sunset' ? Sunset : Moon;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* TOP LEFT — Original FA Monogram & Name */}
      <div className="pointer-events-auto fixed left-3 top-3 sm:left-5 sm:top-5">
        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            setManualDockTab('Home');
            resetCamera();
            discoverSecret('logo-home');
          }}
          className={`${surfaceClass} flex min-h-[44px] items-center gap-2.5 rounded-2xl px-3 py-2 transition hover:scale-[1.02]`}
          title="Return to overview"
        >
          <span className="font-display flex h-9 w-9 items-center justify-center rounded-xl bg-[#202B35] text-sm font-extrabold tracking-tight text-[#FFFDF5]">
            FA
          </span>
          <div className="hidden text-left sm:block">
            <p className="font-display text-sm font-bold leading-tight">{PORTFOLIO_PROFILE.name}</p>
            <p className="font-mono-tech text-[10px] opacity-70">{PORTFOLIO_PROFILE.role}</p>
          </div>
        </button>
      </div>

      {/* TOP RIGHT — Sound, Day/Sunset/Night, View Work, Menu */}
      <div className="pointer-events-auto fixed right-3 top-3 flex items-center gap-2 sm:right-5 sm:top-5">
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              toggleSound();
              setSoundMenuOpen((prev) => !prev);
            }}
            className={`${surfaceClass} flex h-11 w-11 items-center justify-center rounded-full transition hover:scale-105`}
            aria-label={soundEnabled ? 'Audio settings' : 'Enable sound'}
            title={`Sound: ${soundEnabled ? 'On' : 'Off'}`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#477CF6]" />
            ) : (
              <VolumeX className="h-4 w-4 opacity-70" />
            )}
          </button>

          {soundMenuOpen && soundEnabled && (
            <div className={`${surfaceClass} absolute right-0 mt-2 w-48 rounded-2xl p-3 text-xs`}>
              <p className="font-mono-tech mb-2 text-[10px] font-semibold uppercase tracking-wider opacity-65">
                Audio Channels
              </p>
              <label className="flex cursor-pointer items-center justify-between py-1">
                <span>Ambience</span>
                <input
                  type="checkbox"
                  checked={!ambienceMuted}
                  onChange={(e) => setAmbienceMuted(!e.target.checked)}
                />
              </label>
              <label className="flex cursor-pointer items-center justify-between py-1">
                <span>Sound Effects</span>
                <input
                  type="checkbox"
                  checked={!sfxMuted}
                  onChange={(e) => setSfxMuted(!e.target.checked)}
                />
              </label>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            cycleLighting();
          }}
          className={`${surfaceClass} flex h-11 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition hover:scale-105`}
          aria-label="Cycle Day, Sunset, and Night mode"
          title={`Mode: ${lighting}`}
        >
          <LightingIcon className="h-4 w-4 text-[#D88561]" />
          <span className="hidden capitalize sm:inline">{lighting}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            setMode('recruiter');
          }}
          className="flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#202B35] px-4 py-2 text-xs font-semibold text-[#FFFDF5] shadow-md transition hover:scale-105"
        >
          <Briefcase className="h-3.5 w-3.5 text-[#F7D681]" />
          <span>View Work</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playUiClick();
            setMenuOpen(!menuOpen);
          }}
          className={`${surfaceClass} flex h-11 w-11 items-center justify-center rounded-full transition hover:scale-105`}
          aria-label="Open world menu"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* BOTTOM LEFT — Active District Indicator (desktop lg+ bottom-left, tablet/mobile compact top-left under logo) */}
      <div className="pointer-events-auto fixed left-3 top-[74px] sm:left-5 sm:top-20 lg:bottom-5 lg:top-auto">
        <div className={`${surfaceClass} rounded-2xl px-3 py-1.5 sm:px-4 sm:py-2.5`}>
          <p className="font-mono-tech text-[9px] font-semibold uppercase tracking-[0.18em] text-[#D88561] sm:text-[10px]">
            {currentDistrict.name}
          </p>
          <p className="font-display hidden text-xs font-semibold sm:block">{currentDistrict.chapter}</p>
        </div>
      </div>

      {/* BOTTOM CENTRE — Floating Navigation Dock */}
      {!journey.active && (
        <nav
          aria-label="World Navigation Dock"
          className="pointer-events-auto fixed bottom-3 left-1/2 flex max-w-[96vw] -translate-x-1/2 items-center justify-center sm:bottom-5"
        >
          <div className={`${surfaceClass} custom-scroll flex max-w-[96vw] items-center gap-0.5 overflow-x-auto rounded-full px-1.5 py-1 sm:gap-1 sm:px-2 sm:py-1.5`}>
            {[
              {
                label: 'Home' as const,
                action: () => {
                  setManualDockTab('Home');
                  resetCamera();
                },
              },
              {
                label: 'About' as const,
                action: () => {
                  setManualDockTab('Home');
                  selectLocation('my-home');
                },
              },
              {
                label: 'Education' as const,
                action: () => {
                  setManualDockTab('Home');
                  selectLocation('theem-college');
                },
              },
              {
                label: 'Skills' as const,
                action: () => {
                  setManualDockTab('Home');
                  selectLocation('computer-lab');
                },
              },
              {
                label: 'Projects' as const,
                action: () => {
                  setManualDockTab('Projects');
                  focusDistrict('tech-city');
                },
              },
              {
                label: 'Journey' as const,
                action: () => {
                  setManualDockTab('Home');
                  startJourney();
                },
              },
              {
                label: 'Contact' as const,
                action: () => {
                  setManualDockTab('Home');
                  selectLocation('contact-tower');
                },
              },
            ].map((item) => {
              const isActive = activeDockTab === item.label;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    item.action();
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-full px-1.5 py-1 text-[10px] font-semibold transition sm:min-h-[38px] sm:px-3 sm:py-1.5 sm:text-xs ${
                    isActive
                      ? 'bg-[#477CF6] text-white shadow-sm hover:bg-[#356ae4]'
                      : isNight
                        ? 'text-[#FFFDF5] hover:bg-white/10'
                        : 'text-[#202B35] hover:bg-[#202B35]/8'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* BOTTOM RIGHT — Camera & Mini Map Controls (hidden behind menu on tiny mobile, cleanly positioned at lg+) */}
      <div className="pointer-events-auto fixed bottom-16 right-3 flex flex-col items-end gap-2 sm:bottom-20 sm:right-5 lg:bottom-5">
        {miniMapOpen && (
          <div className={`${surfaceClass} w-60 rounded-2xl p-3`}>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-wider opacity-70">
                World Mini-Map
              </span>
              <span className="font-mono-tech text-[10px] text-[#477CF6]">4 Districts</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    focusDistrict(d.id);
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold transition ${
                    activeDistrict === d.id
                      ? 'border-[#477CF6] bg-[#477CF6]/12 text-[#477CF6]'
                      : 'border-[#202B35]/10 hover:bg-[#202B35]/6'
                  }`}
                >
                  <p className="font-display">{d.name}</p>
                  <p className="text-[10px] font-normal opacity-70">{d.subtitle}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={`${surfaceClass} hidden items-center gap-1 rounded-full p-1 sm:flex`}>
          <button
            type="button"
            onClick={() => issueCameraCommand({ type: 'zoomIn' })}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#202B35]/8"
            aria-label="Zoom in"
            title="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => issueCameraCommand({ type: 'zoomOut' })}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#202B35]/8"
            aria-label="Zoom out"
            title="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => resetCamera()}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#202B35]/8"
            aria-label="Reset camera"
            title="Reset camera (R)"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#202B35]/8"
            aria-label="Toggle fullscreen"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMiniMapOpen(!miniMapOpen)}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
              miniMapOpen ? 'bg-[#477CF6] text-white' : 'hover:bg-[#202B35]/8'
            }`}
            aria-label="Toggle mini map"
            title="Mini Map"
          >
            <MapIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* GUIDED TRAIN JOURNEY HUD */}
      <AnimatePresence>
        {journey.active && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18 }}
            className="pointer-events-auto fixed bottom-3 left-1/2 z-30 w-[94vw] max-w-xl -translate-x-1/2 sm:bottom-5"
          >
            <div className={`${surfaceClass} rounded-3xl p-4`}>
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <TrainFront className="h-4 w-4 text-[#477CF6]" />
                    <span className="font-mono-tech text-[10px] font-semibold uppercase tracking-[0.18em] text-[#477CF6]">
                      {currentStation.stationName} • {currentStation.stationSubtitle}
                    </span>
                  </div>
                  <h3 className="font-display mt-1 text-base font-bold sm:text-lg">
                    {currentStation.headline}
                  </h3>
                </div>
                <span className="font-mono-tech rounded-full bg-[#477CF6]/12 px-2.5 py-0.5 text-[10px] font-semibold text-[#477CF6]">
                  {journey.doorsOpen ? 'Doors Open' : 'En Route'}
                </span>
              </div>

              {journey.chapterOpen && (
                <p className="mb-3 text-xs leading-relaxed opacity-85">
                  {currentStation.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    prevStation();
                  }}
                  className="flex min-h-[38px] items-center gap-1 rounded-full border border-[#202B35]/15 px-3 py-1.5 text-xs font-semibold hover:bg-[#202B35]/6"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous Station</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    nextStation();
                  }}
                  className="flex min-h-[38px] items-center gap-1 rounded-full bg-[#477CF6] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#356ae4]"
                >
                  <span>Next Station</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    togglePauseJourney();
                  }}
                  className="flex min-h-[38px] items-center gap-1 rounded-full border border-[#202B35]/15 px-3 py-1.5 text-xs font-semibold hover:bg-[#202B35]/6"
                >
                  {journey.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  <span>{journey.paused ? 'Resume' : 'Pause Journey'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    stopJourney();
                  }}
                  className="flex min-h-[38px] items-center gap-1 rounded-full border border-[#202B35]/15 px-3 py-1.5 text-xs font-semibold hover:bg-[#202B35]/6"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>Explore Freely</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    stopJourney();
                    resetCamera();
                  }}
                  className="flex min-h-[38px] items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium opacity-75 hover:opacity-100"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  <span>Skip Journey</span>
                </button>
              </div>
              <p className="font-mono-tech mt-2 text-[10px] opacity-60">
                Tip: Scroll wheel moves the train forward/backward along the track.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SLIDE-OVER WORLD MENU & SECRETS TRACKER */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            className={`${surfaceClass} custom-scroll pointer-events-auto fixed right-3 top-16 z-40 max-h-[78vh] w-[calc(100vw-24px)] overflow-y-auto rounded-3xl p-5 sm:right-5 sm:top-20 sm:w-80`}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-base font-bold">Explore Destinations</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#202B35]/10"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              {DISTRICTS.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    setMenuOpen(false);
                    focusDistrict(d.id);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold hover:bg-[#202B35]/8"
                >
                  <span>{d.name}</span>
                  <span className="font-mono-tech text-[10px] opacity-65">{d.subtitle}</span>
                </button>
              ))}
            </div>

            <p className="font-mono-tech mb-2 mt-4 text-[10px] font-semibold uppercase tracking-wider opacity-65">
              Featured Projects
            </p>
            <div className="space-y-1">
              {PROJECTS.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => {
                    soundEngine.playBuildingSelect();
                    setMenuOpen(false);
                    selectLocation(p.buildingId);
                  }}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium hover:bg-[#202B35]/8"
                >
                  <span>{p.title}</span>
                  <span className="font-mono-tech text-[10px] text-[#477CF6]">Inspect</span>
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-2xl border border-[#202B35]/10 bg-[#F4ECD8]/45 p-3 text-[#202B35]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-bold">
                  <Sparkles className="h-3.5 w-3.5 text-[#D88561]" />
                  World Secrets
                </span>
                <span className="font-mono-tech text-[11px] font-semibold">
                  {secretsDiscovered.length} of {SECRET_EGGS.length}
                </span>
              </div>
              <p className="mt-1 text-[11px] opacity-75">
                {secretsDiscovered.length} of {SECRET_EGGS.length} secrets discovered. Click trains,
                auto-rickshaws, tea stalls, boats, and more!
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECRET DISCOVERED TOAST */}
      <AnimatePresence>
        {toastVisible && lastSecretToast && (
          <motion.div
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            className="pointer-events-none fixed left-1/2 top-16 z-40 -translate-x-1/2 sm:top-5"
          >
            <div className="hud-surface flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#202B35]">
              <Sparkles className="h-3.5 w-3.5 text-[#D88561]" />
              <span>Secret Discovered: {lastSecretToast.title}</span>
              <span className="font-mono-tech rounded-full bg-[#202B35]/8 px-2 py-0.5 text-[10px]">
                {secretsDiscovered.length}/{SECRET_EGGS.length}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
