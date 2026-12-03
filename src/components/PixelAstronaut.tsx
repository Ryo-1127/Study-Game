import React from 'react';

interface PixelAstronautProps {
  isMoving: boolean;
  direction: 'left' | 'right' | 'idle';
  statusText?: string;
  tagColor?: string;
}

export const PixelAstronaut: React.FC<PixelAstronautProps> = ({
  isMoving,
  direction,
  statusText,
  tagColor = '#06b6d4',
}) => {
  const isFacingLeft = direction === 'left';

  return (
    <div
      className={`relative flex flex-col items-center select-none pointer-events-none transition-transform duration-300 ${
        isMoving ? 'scale-105' : 'animate-bounce'
      }`}
      style={{
        transform: `scaleX(${isFacingLeft ? -1 : 1}) ${
          isMoving ? (isFacingLeft ? 'rotate(8deg)' : 'rotate(-8deg)') : 'rotate(0deg)'
        }`,
      }}
    >
      {/* Status speech badge above astronaut (counter-flipped so text is always readable) */}
      {statusText && (
        <div
          className="absolute -top-7 whitespace-nowrap px-2 py-0.5 rounded bg-slate-950/90 border-2 font-pixel text-[10px] text-white shadow-xl z-30"
          style={{
            borderColor: tagColor,
            transform: `scaleX(${isFacingLeft ? -1 : 1})`, // ensure text doesn't mirror
          }}
        >
          {statusText}
        </div>
      )}

      {/* SVG Pixel Astronaut Sprite */}
      <svg
        width="46"
        height="56"
        viewBox="0 0 24 30"
        className="pixelated drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Drop shadow on ground */}
        <ellipse cx="12" cy="28.5" rx="7" ry="1.5" fill="rgba(0,0,0,0.4)" />

        {/* Jetpack on the back (left side) */}
        <rect x="3" y="10" width="3" height="11" fill="#475569" />
        <rect x="4" y="9" width="2" height="2" fill="#fbbf24" />
        <rect x="3" y="21" width="3" height="2" fill="#334155" />

        {/* Thruster Flames when moving */}
        {isMoving && (
          <g className="animate-pulse">
            <polygon points="3,23 6,23 4.5,29" fill="#38bdf8" />
            <polygon points="3.5,23 5.5,23 4.5,27" fill="#ffffff" />
            <circle cx="4.5" cy="27" r="1" fill="#f59e0b" className="animate-ping" />
          </g>
        )}

        {/* Space Helmet Outer Shell */}
        <rect x="6" y="2" width="13" height="12" rx="2" fill="#cbd5e1" />
        <rect x="7" y="1" width="11" height="2" fill="#e2e8f0" />
        <rect x="6" y="3" width="1" height="10" fill="#94a3b8" />
        <rect x="18" y="3" width="1" height="10" fill="#64748b" />

        {/* Helmet Visor (Dark Green Glass with Reflection) */}
        <rect x="8" y="4" width="9" height="7" rx="1" fill="#064e3b" />
        <rect x="9" y="5" width="7" height="5" fill="#047857" />
        {/* Visor Glare / Reflection */}
        <rect x="13" y="5" width="2" height="3" fill="#34d399" />
        <rect x="14" y="6" width="1" height="1" fill="#ffffff" />

        {/* Neck collar */}
        <rect x="7" y="13" width="11" height="2" fill="#475569" />

        {/* Suit Torso */}
        <rect x="6" y="15" width="13" height="8" fill="#e2e8f0" />
        <rect x="7" y="15" width="2" height="8" fill="#cbd5e1" />
        <rect x="17" y="15" width="2" height="8" fill="#94a3b8" />

        {/* Chest Telemetry / Controls */}
        <rect x="10" y="16" width="5" height="4" fill="#334155" />
        <rect x="11" y="17" width="1" height="1" fill="#ef4444" />
        <rect x="13" y="17" width="1" height="1" fill="#10b981" />
        <rect x="11" y="19" width="3" height="1" fill="#38bdf8" />

        {/* Right Arm & Glove */}
        <rect x="18" y="15" width="3" height="7" rx="1" fill="#cbd5e1" />
        <rect x="18" y="20" width="3" height="2" fill="#b45309" />

        {/* Belt */}
        <rect x="6" y="22" width="13" height="2" fill="#475569" />
        <rect x="11" y="22" width="3" height="2" fill="#fbbf24" />

        {/* Legs & Boots */}
        <rect x="8" y="24" width="4" height="4" fill="#cbd5e1" />
        <rect x="13" y="24" width="4" height="4" fill="#94a3b8" />
        {/* Boots */}
        <rect x="7" y="26" width="5" height="2" fill="#b45309" />
        <rect x="13" y="26" width="5" height="2" fill="#92400e" />
      </svg>
    </div>
  );
};
