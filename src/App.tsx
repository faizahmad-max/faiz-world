import { Component, ReactNode, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useParams } from 'react-router';
import { WorldCanvas } from './scene/WorldCanvas';
import { OpeningOverlay } from './components/OpeningOverlay';
import { FloatingHud } from './components/FloatingHud';
import { LocationPanel } from './components/LocationPanel';
import { CaseStudyModal } from './components/CaseStudyModal';
import { RecruiterView } from './components/RecruiterView';
import { useWorldStore } from './store/useWorldStore';
import { soundEngine } from './audio/soundEngine';
import { PROJECTS } from './data/portfolioData';

class WebGLErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return <RecruiterView isFallback />;
    }
    return this.props.children;
  }
}

function RouteSync() {
  const { slug } = useParams<{ slug?: string }>();
  const openCaseStudy = useWorldStore((s) => s.openCaseStudy);
  const setStage = useWorldStore((s) => s.setStage);

  useEffect(() => {
    if (slug && PROJECTS.some((p) => p.slug === slug)) {
      setStage('exploring');
      openCaseStudy(slug);
    }
  }, [slug, openCaseStudy, setStage]);

  return null;
}

function WorldShell() {
  const soundEnabled = useWorldStore((s) => s.soundEnabled);
  const ambienceMuted = useWorldStore((s) => s.ambienceMuted);
  const sfxMuted = useWorldStore((s) => s.sfxMuted);
  const lighting = useWorldStore((s) => s.lighting);
  const webglSupported = useWorldStore((s) => s.webglSupported);
  const setWebglSupported = useWorldStore((s) => s.setWebglSupported);
  const journeyActive = useWorldStore((s) => s.journey.active);
  const nudgeJourneyScroll = useWorldStore((s) => s.nudgeJourneyScroll);

  // Detect WebGL capability upfront for accessible fallback
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, [setWebglSupported]);

  // Sync audio preferences with soundEngine
  useEffect(() => {
    soundEngine.syncState(soundEnabled, ambienceMuted, sfxMuted, lighting);
  }, [soundEnabled, ambienceMuted, sfxMuted, lighting]);

  // Optional scroll-based journey progression when Guided Journey Mode is active
  useEffect(() => {
    if (!journeyActive) return;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 4) {
        nudgeJourneyScroll(e.deltaY);
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [journeyActive, nudgeJourneyScroll]);

  if (!webglSupported) {
    return (
      <>
        <RecruiterView isFallback />
        <CaseStudyModal />
      </>
    );
  }

  return (
    <WebGLErrorBoundary>
      <div className="relative h-full w-full overflow-hidden">
        <WorldCanvas />
        <OpeningOverlay />
        <FloatingHud />
        <LocationPanel />
        <CaseStudyModal />
        <RecruiterView />
      </div>
    </WebGLErrorBoundary>
  );
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <RouteSync />
              <WorldShell />
            </>
          }
        />
        <Route
          path="/project/:slug"
          element={
            <>
              <RouteSync />
              <WorldShell />
            </>
          }
        />
        <Route path="*" element={<WorldShell />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
