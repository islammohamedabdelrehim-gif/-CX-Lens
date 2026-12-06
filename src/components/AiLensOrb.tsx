import React from 'react';

interface AiLensOrbProps {
  size?: 'hero' | 'avatar' | 'header';
  pulsing?: boolean;
}

/**
 * Scalable Vodafone Red Circle Speechmark SVG (no fixed width/height so CSS scales it cleanly).
 */
const VodafoneLogoSvg: React.FC<{ className?: string }> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 100 100"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Vodafone"
    className={className}
  >
    <circle cx="50" cy="50" r="50" fill="#E60000" />
    <path
      d="M 63.5 16.2 C 42.5 15.8 25.5 32.8 25.5 54.0 C 25.5 69.8 36.8 81.8 51.2 81.8 C 65.2 81.8 75.2 71.2 75.2 57.5 C 75.2 44.5 65.4 35.2 53.2 35.2 C 50.8 35.2 48.6 35.6 46.8 36.2 C 47.6 25.6 54.4 18.8 63.5 16.2 Z"
      fill="#FFFFFF"
    />
  </svg>
);

export const AiLensOrb: React.FC<AiLensOrbProps> = ({
  size = 'hero',
  pulsing = false,
}) => {
  if (size === 'header') {
    return (
      <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
        {/* Delicate ambient glow */}
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full blur-md opacity-30 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(230,0,0,0.85) 0%, transparent 72%)',
          }}
        />
        {/* Very thin crimson-and-silver orbital ring */}
        <div
          aria-hidden="true"
          className="ai-ring-orbit absolute inset-0 rounded-full p-[1px]"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(230,0,0,0.85) 0deg, rgba(226,232,240,0.6) 115deg, rgba(255,255,255,0.08) 220deg, rgba(230,0,0,0.85) 360deg)',
          }}
        >
          <div className="w-full h-full rounded-full bg-[#0A0B0D]" />
        </div>
        {/* Vodafone Red Circle SVG */}
        <div className="relative w-6 h-6 rounded-full overflow-hidden shadow-[0_0_8px_rgba(230,0,0,0.35)]">
          <VodafoneLogoSvg />
        </div>
      </div>
    );
  }

  if (size === 'avatar') {
    return (
      <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
        {/* Subtle ambient glow */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-full blur-md pointer-events-none ${
            pulsing ? 'ai-halo-breathe' : 'opacity-25'
          }`}
          style={{
            background:
              'radial-gradient(circle, rgba(230,0,0,0.9) 0%, transparent 72%)',
          }}
        />
        {/* Thin crimson-and-silver orbital ring (accelerates gently while thinking) */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-full p-[1px] ${
            pulsing ? 'ai-ring-orbit-active' : 'ai-ring-orbit'
          }`}
          style={{
            background:
              'conic-gradient(from 25deg, rgba(230,0,0,0.9) 0deg, rgba(226,232,240,0.7) 110deg, rgba(255,255,255,0.06) 230deg, rgba(230,0,0,0.9) 360deg)',
          }}
        >
          <div className="w-full h-full rounded-full bg-[#0A0B0D]" />
        </div>
        {/* Vodafone Red Circle SVG */}
        <div className="relative w-6 h-6 rounded-full overflow-hidden">
          <VodafoneLogoSvg />
        </div>
      </div>
    );
  }

  // Hero welcome emblem: Official Vodafone Red Circle wrapped in a thin, softly breathing crimson-and-silver orbital ring + delicate ambient glow
  return (
    <div className="relative w-[76px] h-[76px] flex items-center justify-center">
      {/* Delicate breathing crimson-and-silver ambient glow */}
      <div
        aria-hidden="true"
        className="ai-halo-breathe absolute -inset-3 rounded-full blur-2xl pointer-events-none"
        style={{
          background:
            'radial-gradient(circle, rgba(230,0,0,0.72) 0%, rgba(226,232,240,0.18) 52%, transparent 75%)',
        }}
      />

      {/* Outer ultra-thin hairline silver-crimson orbital ring */}
      <div
        aria-hidden="true"
        className="ai-ring-orbit absolute inset-0 rounded-full p-[1.25px]"
        style={{
          background:
            'conic-gradient(from 0deg, rgba(230,0,0,0.95) 0deg, rgba(226,232,240,0.75) 95deg, rgba(255,255,255,0.06) 210deg, rgba(230,0,0,0.3) 300deg, rgba(230,0,0,0.95) 360deg)',
        }}
      >
        <div className="w-full h-full rounded-full bg-[#0A0B0D]" />
      </div>

      {/* Crisp Vodafone Red Circle SVG cleanly centered inside the orbital ring */}
      <div className="relative w-14 h-14 rounded-full overflow-hidden shadow-[0_0_20px_rgba(230,0,0,0.38)] ring-1 ring-white/10">
        <VodafoneLogoSvg />
      </div>
    </div>
  );
};
