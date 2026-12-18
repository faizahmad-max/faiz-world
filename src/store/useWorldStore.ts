import { create } from 'zustand';
import { DISTRICTS, DistrictId, PROJECTS, SECRET_EGGS } from '../data/portfolioData';

export type ExperienceStage = 'loading' | 'welcome' | 'intro' | 'exploring';
export type ExperienceMode = 'explore' | 'journey' | 'recruiter';
export type LightingMode = 'day' | 'sunset' | 'night';
export type AvatarAction =
  | 'idle'
  | 'waving'
  | 'walking'
  | 'looking'
  | 'sitting'
  | 'laptop'
  | 'boarding'
  | 'exiting';

export interface CameraSnapshot {
  position: [number, number, number];
  target: [number, number, number];
  zoom: number;
}

export interface CameraCommand {
  id: number;
  type: 'focus' | 'reset' | 'zoomIn' | 'zoomOut' | 'rotate' | 'restore';
  target?: [number, number, number];
  position?: [number, number, number];
  zoom?: number;
  azimuthDelta?: number;
  duration?: number;
}

export interface AvatarState {
  action: AvatarAction;
  speech: string | null;
  speechSeq: number;
  targetPosition: [number, number, number] | null;
  homeLightsOn: boolean;
}

export interface JourneyState {
  active: boolean;
  stationIndex: number; // 0..3
  paused: boolean;
  trainT: number; // 0..1 spline parameter
  speed: number;
  doorsOpen: boolean;
  chapterOpen: boolean;
  boardingPhase: 'none' | 'boarding' | 'riding' | 'arrived';
}

interface WorldStore {
  stage: ExperienceStage;
  loadProgress: number;
  mode: ExperienceMode;
  lighting: LightingMode;
  soundEnabled: boolean;
  ambienceMuted: boolean;
  sfxMuted: boolean;
  activeDistrict: DistrictId;
  hoveredLocationId: string | null;
  selectedLocationId: string | null;
  previewProjectSlug: string | null;
  caseStudySlug: string | null;
  menuOpen: boolean;
  miniMapOpen: boolean;
  lowPowerMode: boolean;
  reducedMotion: boolean;
  webglSupported: boolean;

  cameraCommand: CameraCommand | null;
  savedCameraSnapshot: CameraSnapshot | null;
  liveCameraSnapshot: CameraSnapshot;

  journey: JourneyState;
  avatar: AvatarState;

  secretsDiscovered: string[];
  lastSecretToast: { id: string; title: string } | null;

  // Interactive world entity timestamps
  worldTriggers: {
    trainHornAt: number;
    rickshawBoostAt: number;
    dogWagAt: number;
    teaSteamAt: number;
    cricketShotAt: number;
    boatBoostAt: number;
    dishSpinAt: number;
    labScreensActive: boolean;
  };

  // Actions
  setLoadProgress: (progress: number) => void;
  setStage: (stage: ExperienceStage) => void;
  enterWorld: (targetMode?: ExperienceMode) => void;
  skipIntro: () => void;
  setMode: (mode: ExperienceMode) => void;
  setLighting: (lighting: LightingMode) => void;
  cycleLighting: () => void;
  toggleSound: () => void;
  setAmbienceMuted: (muted: boolean) => void;
  setSfxMuted: (muted: boolean) => void;
  setActiveDistrict: (district: DistrictId) => void;
  setHoveredLocation: (id: string | null) => void;
  selectLocation: (id: string | null, opts?: { openCaseStudy?: boolean }) => void;
  openProjectPreview: (slug: string) => void;
  openCaseStudy: (slug: string | null) => void;
  closePanels: () => void;
  setMenuOpen: (open: boolean) => void;
  setMiniMapOpen: (open: boolean) => void;
  setWebglSupported: (supported: boolean) => void;
  setLowPowerMode: (low: boolean) => void;

  // Camera
  issueCameraCommand: (cmd: Omit<CameraCommand, 'id'>) => void;
  setLiveCameraSnapshot: (snap: CameraSnapshot) => void;
  saveCameraSnapshot: () => void;
  restoreSavedCamera: () => void;
  focusDistrict: (districtId: DistrictId) => void;
  resetCamera: () => void;

  // Journey
  startJourney: () => void;
  stopJourney: () => void;
  nextStation: () => void;
  prevStation: () => void;
  goToStation: (index: number) => void;
  togglePauseJourney: () => void;
  nudgeJourneyScroll: (delta: number) => void;
  updateJourneyRuntime: (patch: Partial<JourneyState>) => void;

  // Avatar
  setAvatarAction: (action: AvatarAction, speech?: string | null) => void;
  walkAvatarTo: (target: [number, number, number], speech?: string) => void;
  clearAvatarSpeech: () => void;

  // Secrets & triggers
  discoverSecret: (secretId: string) => void;
  triggerWorldEntity: (key: keyof WorldStore['worldTriggers']) => void;
}

const STORAGE_LIGHTING_KEY = 'faiz_world_lighting_v1';
const STORAGE_SECRETS_KEY = 'faiz_world_secrets_v1';

function readStoredLighting(): LightingMode {
  try {
    const val = localStorage.getItem(STORAGE_LIGHTING_KEY);
    if (val === 'day' || val === 'sunset' || val === 'night') return val;
  } catch {
    // ignore storage errors
  }
  return 'day';
}

function readStoredSecrets(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_SECRETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

function detectLowPower(): boolean {
  if (typeof window === 'undefined') return false;
  const cores = navigator.hardwareConcurrency || 8;
  const isMobile = window.innerWidth < 768;
  return cores <= 4 || isMobile;
}

function detectReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

let cmdCounter = 1;

export const DEFAULT_CAMERA_TARGET: [number, number, number] = [0, 1, 0];
export const DEFAULT_CAMERA_ZOOM = 13.5;

export const useWorldStore = create<WorldStore>((set, get) => ({
  stage: 'loading',
  loadProgress: 0,
  mode: 'explore',
  lighting: readStoredLighting(),
  soundEnabled: false,
  ambienceMuted: false,
  sfxMuted: false,
  activeDistrict: 'boisar',
  hoveredLocationId: null,
  selectedLocationId: null,
  previewProjectSlug: null,
  caseStudySlug: null,
  menuOpen: false,
  miniMapOpen: false,
  lowPowerMode: detectLowPower(),
  reducedMotion: detectReducedMotion(),
  webglSupported: true,

  cameraCommand: null,
  savedCameraSnapshot: null,
  liveCameraSnapshot: {
    position: [58, 44, 58],
    target: DEFAULT_CAMERA_TARGET,
    zoom: DEFAULT_CAMERA_ZOOM,
  },

  journey: {
    active: false,
    stationIndex: 0,
    paused: false,
    trainT: 0.04,
    speed: 0,
    doorsOpen: true,
    chapterOpen: false,
    boardingPhase: 'none',
  },

  avatar: {
    action: 'idle',
    speech: null,
    speechSeq: 0,
    targetPosition: null,
    homeLightsOn: false,
  },

  secretsDiscovered: readStoredSecrets(),
  lastSecretToast: null,

  worldTriggers: {
    trainHornAt: 0,
    rickshawBoostAt: 0,
    dogWagAt: 0,
    teaSteamAt: 0,
    cricketShotAt: 0,
    boatBoostAt: 0,
    dishSpinAt: 0,
    labScreensActive: false,
  },

  setLoadProgress: (progress) => set({ loadProgress: Math.min(100, Math.max(0, progress)) }),

  setStage: (stage) => set({ stage }),

  enterWorld: (targetMode = 'explore') => {
    const reduced = get().reducedMotion;
    if (targetMode === 'recruiter') {
      set({
        stage: 'exploring',
        mode: 'recruiter',
      });
      return;
    }

    if (targetMode === 'journey') {
      set({
        stage: 'exploring',
        mode: 'journey',
      });
      get().startJourney();
      return;
    }

    if (reduced) {
      set({
        stage: 'exploring',
        mode: 'explore',
        avatar: {
          ...get().avatar,
          action: 'waving',
          speech: "Hey, I'm Faiz. Welcome to my little world!",
          speechSeq: get().avatar.speechSeq + 1,
        },
      });
      get().resetCamera();
      return;
    }

    // Cinematic 5-8s intro sequence into Boisar platform
    set({
      stage: 'intro',
      mode: 'explore',
      activeDistrict: 'boisar',
      cameraCommand: {
        id: cmdCounter++,
        type: 'focus',
        target: [-35, 2, 10],
        zoom: 26,
        duration: 1.8,
      },
      avatar: {
        ...get().avatar,
        action: 'waving',
        speech: "Hey, I'm Faiz. Welcome to my little world!",
        speechSeq: get().avatar.speechSeq + 1,
      },
    });
  },

  skipIntro: () => {
    set({
      stage: 'exploring',
      mode: 'explore',
    });
    get().resetCamera();
  },

  setMode: (mode) => {
    const prev = get().mode;
    if (mode === 'recruiter' && prev !== 'recruiter') {
      get().saveCameraSnapshot();
      set({ mode: 'recruiter', menuOpen: false });
    } else if (mode === 'explore') {
      set({
        mode: 'explore',
        journey: { ...get().journey, active: false, chapterOpen: false, boardingPhase: 'none' },
      });
      if (prev === 'recruiter' && get().savedCameraSnapshot) {
        get().restoreSavedCamera();
      }
    } else if (mode === 'journey') {
      get().startJourney();
    }
  },

  setLighting: (lighting) => {
    try {
      localStorage.setItem(STORAGE_LIGHTING_KEY, lighting);
    } catch {
      // ignore
    }
    set({ lighting });
  },

  cycleLighting: () => {
    const order: LightingMode[] = ['day', 'sunset', 'night'];
    const current = get().lighting;
    const next = order[(order.indexOf(current) + 1) % order.length];
    get().setLighting(next);
  },

  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
  setAmbienceMuted: (muted) => set({ ambienceMuted: muted }),
  setSfxMuted: (muted) => set({ sfxMuted: muted }),
  setActiveDistrict: (activeDistrict) => set({ activeDistrict }),
  setHoveredLocation: (hoveredLocationId) => set({ hoveredLocationId }),

  selectLocation: (id, opts) => {
    if (!id) {
      get().closePanels();
      return;
    }

    // Save snapshot if nothing was selected yet
    if (!get().selectedLocationId && !get().previewProjectSlug && !get().caseStudySlug) {
      get().saveCameraSnapshot();
    }

    const project = PROJECTS.find((p) => p.buildingId === id || p.slug === id);
    if (project) {
      set({
        selectedLocationId: project.buildingId,
        previewProjectSlug: project.slug,
        caseStudySlug: opts?.openCaseStudy ? project.slug : null,
        activeDistrict: project.district,
        cameraCommand: {
          id: cmdCounter++,
          type: 'focus',
          target: project.focusTarget,
          zoom: project.focusZoom,
          duration: 1.4,
        },
        avatar: {
          ...get().avatar,
          action: 'walking',
          targetPosition: [project.focusTarget[0] - 3, 0, project.focusTarget[2] + 4],
          speech: `Let's explore ${project.title}!`,
          speechSeq: get().avatar.speechSeq + 1,
        },
      });
      return;
    }

    // District landmarks (My Home, College, Computer Lab, Future Office, Contact Tower)
    const districtMap: Record<
      string,
      { district: DistrictId; target: [number, number, number]; zoom: number; walk: [number, number, number]; speech: string }
    > = {
      'my-home': {
        district: 'boisar',
        target: [-40, 2.2, 20],
        zoom: 34,
        walk: [-37, 0, 21],
        speech: 'Home sweet home in Boisar!',
      },
      'theem-college': {
        district: 'campus',
        target: [-28, 2.5, -22],
        zoom: 32,
        walk: [-25, 0, -17],
        speech: 'This is where I study B.E. CSE (AI & ML).',
      },
      'computer-lab': {
        district: 'campus',
        target: [-16, 2.0, -17],
        zoom: 35,
        walk: [-16, 0, -13],
        speech: 'Where algorithms and code come alive!',
      },
      'future-office': {
        district: 'mumbai',
        target: [28, 4.0, 18],
        zoom: 33,
        walk: [25, 0, 21],
        speech: 'Building the next chapter in Mumbai.',
      },
      'contact-tower': {
        district: 'mumbai',
        target: [39, 4.5, 22],
        zoom: 33,
        walk: [36, 0, 24],
        speech: "Let's build something together!",
      },
    };

    const meta = districtMap[id];
    if (meta) {
      if (id === 'computer-lab') {
        get().discoverSecret('lab-screens');
      }
      set({
        selectedLocationId: id,
        previewProjectSlug: null,
        caseStudySlug: null,
        activeDistrict: meta.district,
        worldTriggers:
          id === 'computer-lab'
            ? { ...get().worldTriggers, labScreensActive: true }
            : get().worldTriggers,
        cameraCommand: {
          id: cmdCounter++,
          type: 'focus',
          target: meta.target,
          zoom: meta.zoom,
          duration: 1.4,
        },
        avatar: {
          ...get().avatar,
          action: 'walking',
          targetPosition: meta.walk,
          speech: meta.speech,
          speechSeq: get().avatar.speechSeq + 1,
          homeLightsOn: id === 'my-home' ? true : get().avatar.homeLightsOn,
        },
      });
    }
  },

  openProjectPreview: (slug) => {
    const project = PROJECTS.find((p) => p.slug === slug);
    if (!project) return;
    get().selectLocation(project.buildingId);
  },

  openCaseStudy: (slug) => {
    if (!slug) {
      set({ caseStudySlug: null });
      return;
    }
    const project = PROJECTS.find((p) => p.slug === slug);
    if (project) {
      if (!get().savedCameraSnapshot) {
        get().saveCameraSnapshot();
      }
      set({
        caseStudySlug: slug,
        previewProjectSlug: slug,
        selectedLocationId: project.buildingId,
        activeDistrict: project.district,
      });
    }
  },

  closePanels: () => {
    const hadSelection = Boolean(get().selectedLocationId || get().previewProjectSlug || get().caseStudySlug);
    set({
      selectedLocationId: null,
      previewProjectSlug: null,
      caseStudySlug: null,
      menuOpen: false,
    });
    if (hadSelection && get().savedCameraSnapshot && !get().journey.active) {
      get().restoreSavedCamera();
    }
  },

  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setMiniMapOpen: (miniMapOpen) => set({ miniMapOpen }),
  setWebglSupported: (webglSupported) => set({ webglSupported }),
  setLowPowerMode: (lowPowerMode) => set({ lowPowerMode }),

  issueCameraCommand: (cmd) =>
    set({
      cameraCommand: { ...cmd, id: cmdCounter++ },
    }),

  setLiveCameraSnapshot: (liveCameraSnapshot) => set({ liveCameraSnapshot }),

  saveCameraSnapshot: () => set({ savedCameraSnapshot: { ...get().liveCameraSnapshot } }),

  restoreSavedCamera: () => {
    const snap = get().savedCameraSnapshot;
    if (!snap) return;
    set({
      savedCameraSnapshot: null,
      cameraCommand: {
        id: cmdCounter++,
        type: 'restore',
        position: snap.position,
        target: snap.target,
        zoom: snap.zoom,
        duration: 1.35,
      },
    });
  },

  focusDistrict: (districtId) => {
    const d = DISTRICTS.find((item) => item.id === districtId);
    if (!d) return;
    set({
      activeDistrict: districtId,
      selectedLocationId: null,
      previewProjectSlug: null,
      caseStudySlug: null,
      cameraCommand: {
        id: cmdCounter++,
        type: 'focus',
        target: d.cameraTarget,
        zoom: d.cameraZoom,
        duration: 1.5,
      },
    });
  },

  resetCamera: () =>
    set({
      selectedLocationId: null,
      previewProjectSlug: null,
      caseStudySlug: null,
      savedCameraSnapshot: null,
      cameraCommand: {
        id: cmdCounter++,
        type: 'reset',
        target: DEFAULT_CAMERA_TARGET,
        zoom: DEFAULT_CAMERA_ZOOM,
        duration: 1.4,
      },
    }),

  startJourney: () => {
    const firstStation = DISTRICTS[0];
    set({
      mode: 'journey',
      stage: 'exploring',
      selectedLocationId: null,
      previewProjectSlug: null,
      caseStudySlug: null,
      activeDistrict: firstStation.id,
      journey: {
        active: true,
        stationIndex: 0,
        paused: false,
        trainT: firstStation.stationT,
        speed: 0,
        doorsOpen: true,
        chapterOpen: true,
        boardingPhase: 'boarding',
      },
      avatar: {
        ...get().avatar,
        action: 'boarding',
        speech: 'All aboard the Boisar → Mumbai story express!',
        speechSeq: get().avatar.speechSeq + 1,
      },
    });
  },

  stopJourney: () => {
    set({
      mode: 'explore',
      journey: {
        ...get().journey,
        active: false,
        chapterOpen: false,
        boardingPhase: 'none',
      },
      avatar: {
        ...get().avatar,
        action: 'exiting',
        speech: 'Feel free to explore any corner of the city!',
        speechSeq: get().avatar.speechSeq + 1,
      },
    });
  },

  nextStation: () => {
    const current = get().journey.stationIndex;
    const next = (current + 1) % DISTRICTS.length;
    set({
      activeDistrict: DISTRICTS[next].id,
      journey: {
        ...get().journey,
        stationIndex: next,
        paused: false,
        doorsOpen: false,
        chapterOpen: false,
        boardingPhase: 'riding',
      },
    });
  },

  prevStation: () => {
    const current = get().journey.stationIndex;
    const prev = (current - 1 + DISTRICTS.length) % DISTRICTS.length;
    set({
      activeDistrict: DISTRICTS[prev].id,
      journey: {
        ...get().journey,
        stationIndex: prev,
        paused: false,
        doorsOpen: false,
        chapterOpen: false,
        boardingPhase: 'riding',
      },
    });
  },

  goToStation: (index) => {
    const clamped = ((index % DISTRICTS.length) + DISTRICTS.length) % DISTRICTS.length;
    set({
      activeDistrict: DISTRICTS[clamped].id,
      journey: {
        ...get().journey,
        stationIndex: clamped,
        paused: false,
        doorsOpen: false,
        chapterOpen: false,
        boardingPhase: 'riding',
      },
    });
  },

  togglePauseJourney: () =>
    set((s) => ({
      journey: { ...s.journey, paused: !s.journey.paused },
    })),

  nudgeJourneyScroll: (delta) => {
    const j = get().journey;
    if (!j.active) return;
    let nextT = j.trainT + delta * 0.00045;
    if (nextT >= 1) nextT -= 1;
    if (nextT < 0) nextT += 1;

    // Determine nearest station when nudged by scroll
    let bestIdx = 0;
    let bestDist = 999;
    DISTRICTS.forEach((d, i) => {
      const dist = Math.min(Math.abs(nextT - d.stationT), 1 - Math.abs(nextT - d.stationT));
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    });

    set({
      activeDistrict: DISTRICTS[bestIdx].id,
      journey: {
        ...j,
        trainT: nextT,
        stationIndex: bestIdx,
        paused: true,
        doorsOpen: bestDist < 0.025,
        chapterOpen: bestDist < 0.025,
        boardingPhase: bestDist < 0.025 ? 'arrived' : 'riding',
      },
    });
  },

  updateJourneyRuntime: (patch) =>
    set((s) => ({
      journey: { ...s.journey, ...patch },
    })),

  setAvatarAction: (action, speech) =>
    set((s) => ({
      avatar: {
        ...s.avatar,
        action,
        speech: speech !== undefined ? speech : s.avatar.speech,
        speechSeq: speech !== undefined ? s.avatar.speechSeq + 1 : s.avatar.speechSeq,
      },
    })),

  walkAvatarTo: (targetPosition, speech) =>
    set((s) => ({
      avatar: {
        ...s.avatar,
        action: 'walking',
        targetPosition,
        speech: speech ?? s.avatar.speech,
        speechSeq: speech ? s.avatar.speechSeq + 1 : s.avatar.speechSeq,
      },
    })),

  clearAvatarSpeech: () =>
    set((s) => ({
      avatar: { ...s.avatar, speech: null },
    })),

  discoverSecret: (secretId) => {
    const existing = get().secretsDiscovered;
    const meta = SECRET_EGGS.find((e) => e.id === secretId);
    if (!meta) return;

    if (!existing.includes(secretId)) {
      const updated = [...existing, secretId];
      try {
        localStorage.setItem(STORAGE_SECRETS_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      set({
        secretsDiscovered: updated,
        lastSecretToast: { id: secretId, title: meta.title },
      });
    } else {
      set({ lastSecretToast: { id: secretId, title: meta.title } });
    }
  },

  triggerWorldEntity: (key) =>
    set((s) => ({
      worldTriggers: {
        ...s.worldTriggers,
        [key]: key === 'labScreensActive' ? true : Date.now(),
      },
    })),
}));
