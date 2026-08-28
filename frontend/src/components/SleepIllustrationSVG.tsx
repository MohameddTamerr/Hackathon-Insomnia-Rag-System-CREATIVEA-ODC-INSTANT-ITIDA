"use client";

import React from "react";

interface SleepIllustrationSVGProps {
  isLight?: boolean;
}

export const SleepIllustrationSVG: React.FC<SleepIllustrationSVGProps> = ({ isLight = false }) => {
  return (
    <div className="w-full h-32 relative select-none overflow-hidden rounded-2xl">
      <svg
        viewBox="0 0 240 130"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Night Sky Gradient */}
          <linearGradient id="skyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? "#4f46e5" : "#131438"} />
            <stop offset="50%" stopColor={isLight ? "#6366f1" : "#1a184a"} />
            <stop offset="100%" stopColor={isLight ? "#7c3aed" : "#241e60"} />
          </linearGradient>

          {/* Moon Glow */}
          <filter id="moonGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Blanket Gradient */}
          <linearGradient id="blanketGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? "#4338ca" : "#221c54"} />
            <stop offset="100%" stopColor={isLight ? "#312e81" : "#141038"} />
          </linearGradient>

          {/* Hair Gradient */}
          <linearGradient id="hairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          {/* Pillow Gradient */}
          <linearGradient id="pillowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isLight ? "#e0e7ff" : "#3b3c6e"} />
            <stop offset="100%" stopColor={isLight ? "#c7d2fe" : "#282952"} />
          </linearGradient>
        </defs>

        {/* Backdrop container */}
        <rect width="240" height="130" rx="16" fill="url(#skyGrad)" />

        {/* Ambient Moon Beam Glow */}
        <circle cx="195" cy="38" r="32" fill="#a78bfa" opacity={isLight ? "0.3" : "0.15"} />

        {/* Crescent Moon with gentle breathing/float */}
        <g className="animate-sleep-float">
          {/* Main Moon Body */}
          <path
            d="M 185 20 A 24 24 0 1 0 215 54 A 28 28 0 0 1 185 20 Z"
            fill="#ede9fe"
            filter="url(#moonGlow)"
          />
          {/* Moon Crater details */}
          <circle cx="188" cy="35" r="2" fill="#c4b5fd" opacity="0.4" />
          <circle cx="195" cy="46" r="1.5" fill="#c4b5fd" opacity="0.3" />
        </g>

        {/* Twinkling Multi-point Stars */}
        {/* Star 1 - Top Left Large 4-point star */}
        <g transform="translate(68, 22)">
          <path
            d="M 0,-7 Q 0,0 7,0 Q 0,0 0,7 Q 0,0 -7,0 Q 0,0 0,-7 Z"
            fill="#ffffff"
            className="animate-pulse"
          />
        </g>

        {/* Star 2 - Sparkle */}
        <g transform="translate(132, 28)">
          <path
            d="M 0,-4.5 Q 0,0 4.5,0 Q 0,0 0,4.5 Q 0,0 -4.5,0 Q 0,0 0,-4.5 Z"
            fill="#fbcfe8"
            className="animate-pulse"
            style={{ animationDelay: "1s" }}
          />
        </g>

        {/* Star 3 - Near Moon */}
        <g transform="translate(162, 18)">
          <path
            d="M 0,-3.5 Q 0,0 3.5,0 Q 0,0 0,3.5 Q 0,0 -3.5,0 Q 0,0 0,-3.5 Z"
            fill="#ddd6fe"
            className="animate-pulse"
            style={{ animationDelay: "0.5s" }}
          />
        </g>

        {/* Tiny Background Stars */}
        <circle cx="32" cy="36" r="1.2" fill="#c4b5fd" opacity="0.7" />
        <circle cx="45" cy="52" r="1" fill="#ffffff" opacity="0.8" />
        <circle cx="26" cy="72" r="1.2" fill="#a78bfa" opacity="0.6" />
        <circle cx="152" cy="46" r="1.2" fill="#ffffff" opacity="0.8" />
        <circle cx="218" cy="70" r="1" fill="#c4b5fd" opacity="0.7" />
        <circle cx="225" cy="25" r="1.2" fill="#ffffff" opacity="0.9" />

        {/* Character Sleeping Scene (Group with breathing animation) */}
        <g className="animate-sleep-float">
          {/* Fluffy Pillow */}
          <path
            d="M 40 76 C 36 68, 52 56, 74 60 C 92 64, 100 80, 88 92 C 76 96, 44 88, 40 76 Z"
            fill="url(#pillowGrad)"
          />
          <path
            d="M 44 76 C 42 70, 55 62, 70 65"
            stroke={isLight ? "#a5b4fc" : "#4c4e85"}
            strokeWidth="1.5"
            fill="none"
            strokeLinecap="round"
          />

          {/* Long Flowing Dark Hair Back */}
          <path
            d="M 68 56 C 85 40, 130 45, 155 70 C 168 85, 172 105, 160 115 C 145 125, 110 115, 88 105 Z"
            fill="url(#hairGrad)"
          />

          {/* Head & Neck */}
          <circle cx="95" cy="74" r="23" fill="#fed7aa" />
          <path d="M 108 84 L 118 94 L 102 96 Z" fill="#fdba74" />

          {/* Front Hair Strands */}
          <path
            d="M 76 66 C 74 54, 88 48, 104 50 C 120 52, 126 62, 122 75 C 114 62, 94 62, 85 70 C 80 74, 76 72, 76 66 Z"
            fill="url(#hairGrad)"
          />
          {/* Hair Side Burn */}
          <path
            d="M 76 66 C 73 75, 78 86, 84 88 C 84 80, 80 72, 76 66 Z"
            fill="url(#hairGrad)"
          />

          {/* Ear */}
          <circle cx="116" cy="74" r="5" fill="#fed7aa" />
          <path d="M 115 72 Q 117 74 115 76" stroke="#f97316" strokeWidth="1" fill="none" />

          {/* Peaceful Closed Eye (Curved line with cute eyelash) */}
          <path
            d="M 90 73 Q 95 78 100 73"
            stroke="#431407"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 98 75 L 102 78"
            stroke="#431407"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {/* Soft Eyebrow */}
          <path
            d="M 88 66 Q 95 63 102 67"
            stroke="#431407"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />

          {/* Cute Nose */}
          <path
            d="M 88 77 Q 85 79 89 81"
            stroke="#ea580c"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Gentle Smile */}
          <path
            d="M 94 85 Q 98 89 104 86"
            stroke="#c2410c"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />

          {/* Rosy Blush on Cheek */}
          <ellipse cx="98" cy="81" rx="5.5" ry="3" fill="#f43f5e" opacity="0.35" />

          {/* Pajama Collar */}
          <path
            d="M 112 92 C 120 90, 135 94, 140 102 L 122 108 Z"
            fill={isLight ? "#ffffff" : "#e0e7ff"}
          />

          {/* Sleeping Arms & Hand resting on pillow */}
          <path
            d="M 110 98 C 100 100, 85 96, 75 92 C 70 90, 66 94, 70 98 C 76 104, 95 108, 110 104 Z"
            fill="#fed7aa"
          />
          {/* Fingers */}
          <path
            d="M 70 93 C 68 94, 67 98, 71 98 M 73 91 C 71 93, 71 96, 75 96 M 77 90 C 75 92, 75 95, 79 95"
            stroke="#ea580c"
            strokeWidth="1"
            strokeLinecap="round"
          />

          {/* Cozy Layered Blanket */}
          {/* Blanket Shadow */}
          <path
            d="M 20 130 L 220 130 C 220 110, 195 95, 160 92 C 130 90, 95 94, 60 102 C 35 108, 20 120, 20 130 Z"
            fill="#090820"
            opacity="0.4"
          />

          {/* Main Cozy Blanket Waves */}
          <path
            d="M 0 130 L 240 130 L 240 110 C 210 100, 180 94, 145 92 C 110 90, 75 96, 35 106 C 15 112, 0 120, 0 130 Z"
            fill="url(#blanketGrad)"
          />

          {/* Blanket Top Fold Highlight */}
          <path
            d="M 35 106 C 75 96, 110 90, 145 92 C 180 94, 210 100, 240 110"
            stroke={isLight ? "#818cf8" : "#4f46e5"}
            strokeWidth="2"
            fill="none"
            opacity="0.6"
          />

          {/* Blanket Texture / Waves */}
          <path
            d="M 50 118 C 90 108, 130 104, 180 110"
            stroke={isLight ? "#6366f1" : "#3730a3"}
            strokeWidth="1.5"
            fill="none"
            opacity="0.4"
          />
        </g>
      </svg>
    </div>
  );
};
