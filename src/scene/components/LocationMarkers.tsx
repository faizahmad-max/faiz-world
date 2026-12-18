import { Html } from '@react-three/drei';
import { INTERACTIVE_LOCATIONS } from '../../data/portfolioData';
import { useWorldStore } from '../../store/useWorldStore';
import { soundEngine } from '../../audio/soundEngine';

const CATEGORY_COLORS: Record<string, string> = {
  About: '#D88561',
  Education: '#49795D',
  Skills: '#0EA5E9',
  Project: '#477CF6',
  Career: '#78BDD2',
  Contact: '#202B35',
};

export function LocationMarkers() {
  const stage = useWorldStore((s) => s.stage);
  const mode = useWorldStore((s) => s.mode);
  const hoveredId = useWorldStore((s) => s.hoveredLocationId);
  const selectedId = useWorldStore((s) => s.selectedLocationId);
  const setHovered = useWorldStore((s) => s.setHoveredLocation);
  const selectLocation = useWorldStore((s) => s.selectLocation);

  if (stage !== 'exploring' || mode === 'recruiter') return null;

  return (
    <group>
      {INTERACTIVE_LOCATIONS.map((loc, idx) => {
        const isHovered = hoveredId === loc.id;
        const isSelected = selectedId === loc.id;

        // Hide unnecessary map markers when a specific location/project is focused
        if (selectedId && !isSelected) return null;

        const accent = CATEGORY_COLORS[loc.category] ?? '#477CF6';

        return (
          <Html
            key={loc.id}
            position={loc.position}
            center
            zIndexRange={[15, 0]}
            style={{
              transition: 'opacity 0.4s ease, transform 0.3s ease',
              transitionDelay: `${idx * 45}ms`,
            }}
          >
            <button
              type="button"
              onMouseEnter={() => setHovered(loc.id)}
              onMouseLeave={() => {
                if (useWorldStore.getState().hoveredLocationId === loc.id) setHovered(null);
              }}
              onClick={(e) => {
                e.stopPropagation();
                soundEngine.playBuildingSelect();
                selectLocation(loc.id);
              }}
              className={`group relative flex min-h-[28px] items-center gap-1 rounded-full border px-2 py-0.5 text-left transition-all duration-200 focus:outline-none sm:min-h-[34px] sm:gap-1.5 sm:px-2.5 sm:py-1 ${
                isSelected
                  ? 'scale-105 border-[#477CF6] bg-[#202B35] text-[#FFFDF5] shadow-xl'
                  : isHovered
                    ? 'scale-110 border-[#202B35]/20 bg-[#FFFDF5] text-[#202B35] shadow-xl'
                    : 'border-[#202B35]/10 bg-[#FFFDF5]/92 text-[#202B35] shadow-md hover:scale-105'
              }`}
              aria-label={`${loc.title} — ${loc.subtitle}`}
            >
              <span
                className="h-2 w-2 shrink-0 rounded-full ring-2 ring-white/80 sm:h-2.5 sm:w-2.5"
                style={{ backgroundColor: accent }}
              />
              <span className="font-display whitespace-nowrap text-[10px] font-semibold tracking-tight sm:text-[11px]">
                {loc.title}
              </span>
              {(isHovered || isSelected) && (
                <span className="font-mono-tech hidden whitespace-nowrap rounded-full bg-[#202B35]/8 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-[#202B35]/75 sm:inline-block">
                  {loc.category}
                </span>
              )}
            </button>
          </Html>
        );
      })}
    </group>
  );
}
