import React from 'react';

interface RedRibbonLogoProps {
  className?: string;
  size?: number;
}

export const RedRibbonLogo: React.FC<RedRibbonLogoProps> = ({ className = 'w-8 h-8', size = 32 }) => {
  return (
    <div className={`relative flex items-center justify-center shrink-0 ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 200 240"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="filter drop-shadow-[0_4px_12px_rgba(225,29,72,0.5)] transition-transform hover:scale-105"
      >
        <defs>
          <linearGradient id="ribbonMainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF334B" />
            <stop offset="50%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#9F1239" />
          </linearGradient>
          <linearGradient id="ribbonDarkFold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#BE123C" />
            <stop offset="100%" stopColor="#4C0519" />
          </linearGradient>
          <linearGradient id="ribbonFrontRight" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF4D6D" />
            <stop offset="60%" stopColor="#E11D48" />
            <stop offset="100%" stopColor="#881337" />
          </linearGradient>
          <filter id="ribbonShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="3" dy="5" stdDeviation="4" floodColor="#000000" floodOpacity="0.45" />
          </filter>
        </defs>

        {/* Back Loop Fold (Inside curve) */}
        <path
          d="M68 55 C68 22 132 22 132 55 C132 75 118 95 100 115 C82 95 68 75 68 55 Z"
          fill="url(#ribbonDarkFold)"
        />

        {/* Top Outer Loop Curve */}
        <path
          d="M72 58 C55 42 70 12 100 12 C130 12 145 42 128 58 C118 68 100 90 100 90 C100 90 82 68 72 58 Z"
          fill="url(#ribbonMainGrad)"
        />

        {/* Left Leg (Crosses under) */}
        <path
          d="M108 78 L152 182 C160 200 142 222 122 208 L62 105 Z"
          fill="url(#ribbonDarkFold)"
          filter="url(#ribbonShadow)"
        />

        {/* Right Leg (Crosses over in front) */}
        <path
          d="M92 78 L48 182 C40 200 58 222 78 208 L138 105 Z"
          fill="url(#ribbonFrontRight)"
          filter="url(#ribbonShadow)"
        />

        {/* Center Cross Crossover Glow / Highlight */}
        <ellipse
          cx="100"
          cy="92"
          rx="12"
          ry="16"
          fill="#FF4D6D"
          opacity="0.35"
        />
      </svg>
    </div>
  );
};
