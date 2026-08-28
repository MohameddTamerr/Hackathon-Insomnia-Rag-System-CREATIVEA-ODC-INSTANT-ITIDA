"use client";

import React from "react";

interface NeuralBrainSVGProps {
  isLight?: boolean;
}

export const NeuralBrainSVG: React.FC<NeuralBrainSVGProps> = ({ isLight = false }) => {
  return (
    <div className="w-40 h-32 relative select-none pointer-events-none flex items-center justify-center">
      <svg
        viewBox="0 0 160 120"
        className="w-full h-full animate-brain-pulse overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Cyber Neural Glow Filter */}
          <filter id="neuralGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>

          {/* Line Synapse Gradients */}
          <linearGradient id="synapseViolet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.8" />
          </linearGradient>

          <linearGradient id="synapseCyan" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.8" />
          </linearGradient>

          {/* Node Glow Radial */}
          <radialGradient id="nodeGlow">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="40%" stopColor="#a78bfa" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="coreGlow">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient Neural Core Glow */}
        <circle cx="85" cy="55" r="45" fill="url(#coreGlow)" />

        {/* Outer Brain Contour Curve 1 (Cerebral Cortex Outer Boundary) */}
        <path
          d="M 52 75 C 38 72, 34 50, 44 38 C 50 30, 62 25, 78 24 C 95 23, 115 28, 126 40 C 138 52, 138 70, 128 84 C 120 94, 108 96, 96 95 C 88 102, 74 105, 68 96 C 62 88, 58 82, 52 75 Z"
          fill="none"
          stroke={isLight ? "#8b5cf6" : "#a78bfa"}
          strokeWidth="1.6"
          strokeDasharray="200"
          strokeDashoffset="0"
          filter="url(#neuralGlow)"
          opacity="0.85"
        />

        {/* Inner Brain Contour (Frontal / Temporal / Occipital Sulci) */}
        <path
          d="M 48 48 C 60 40, 78 44, 92 36 C 104 30, 118 36, 124 50 C 114 62, 98 62, 86 70 C 74 78, 62 76, 54 65 Z"
          fill="none"
          stroke={isLight ? "#60a5fa" : "#38bdf8"}
          strokeWidth="1.2"
          opacity="0.75"
        />

        {/* Cerebellum Lower Loop */}
        <path
          d="M 72 82 C 82 86, 98 84, 106 78 C 114 74, 122 80, 118 88 C 112 94, 95 96, 85 92 C 78 88, 74 84, 72 82 Z"
          fill="none"
          stroke="#c084fc"
          strokeWidth="1.2"
          opacity="0.8"
        />

        {/* Neural Network Synapse Line Connections */}
        <g strokeWidth="0.9" opacity="0.65">
          {/* Top Lobe Connections */}
          <line x1="50" y1="36" x2="68" y2="28" stroke="url(#synapseViolet)" />
          <line x1="68" y1="28" x2="88" y2="25" stroke="url(#synapseViolet)" />
          <line x1="88" y1="25" x2="108" y2="30" stroke="url(#synapseViolet)" />
          <line x1="108" y1="30" x2="124" y2="42" stroke="url(#synapseViolet)" />

          {/* Frontal to Mid Lobe */}
          <line x1="50" y1="36" x2="62" y2="48" stroke="url(#synapseCyan)" />
          <line x1="68" y1="28" x2="78" y2="42" stroke="url(#synapseCyan)" />
          <line x1="88" y1="25" x2="92" y2="40" stroke="url(#synapseCyan)" />
          <line x1="108" y1="30" x2="112" y2="46" stroke="url(#synapseCyan)" />
          <line x1="124" y1="42" x2="128" y2="60" stroke="url(#synapseCyan)" />

          {/* Mid Layer Cross-Synapses */}
          <line x1="62" y1="48" x2="78" y2="42" stroke="url(#synapseViolet)" />
          <line x1="78" y1="42" x2="92" y2="40" stroke="url(#synapseViolet)" />
          <line x1="92" y1="40" x2="112" y2="46" stroke="url(#synapseViolet)" />
          <line x1="112" y1="46" x2="128" y2="60" stroke="url(#synapseViolet)" />

          <line x1="42" y1="52" x2="62" y2="48" stroke="url(#synapseCyan)" />
          <line x1="42" y1="52" x2="52" y2="66" stroke="url(#synapseCyan)" />
          <line x1="62" y1="48" x2="72" y2="62" stroke="url(#synapseCyan)" />
          <line x1="78" y1="42" x2="88" y2="58" stroke="url(#synapseCyan)" />
          <line x1="92" y1="40" x2="102" y2="56" stroke="url(#synapseCyan)" />
          <line x1="112" y1="46" x2="118" y2="68" stroke="url(#synapseCyan)" />

          {/* Central Neural Hub Connections */}
          <line x1="52" y1="66" x2="72" y2="62" stroke="url(#synapseViolet)" />
          <line x1="72" y1="62" x2="88" y2="58" stroke="url(#synapseViolet)" />
          <line x1="88" y1="58" x2="102" y2="56" stroke="url(#synapseViolet)" />
          <line x1="102" y1="56" x2="118" y2="68" stroke="url(#synapseViolet)" />
          <line x1="118" y1="68" x2="128" y2="60" stroke="url(#synapseViolet)" />

          {/* Lower Temporal & Occipital Connections */}
          <line x1="52" y1="66" x2="62" y2="80" stroke="url(#synapseCyan)" />
          <line x1="72" y1="62" x2="78" y2="78" stroke="url(#synapseCyan)" />
          <line x1="88" y1="58" x2="94" y2="76" stroke="url(#synapseCyan)" />
          <line x1="102" y1="56" x2="112" y2="78" stroke="url(#synapseCyan)" />
          <line x1="118" y1="68" x2="122" y2="84" stroke="url(#synapseCyan)" />

          {/* Base / Cerebellum Synapses */}
          <line x1="62" y1="80" x2="78" y2="78" stroke="url(#synapseViolet)" />
          <line x1="78" y1="78" x2="94" y2="76" stroke="url(#synapseViolet)" />
          <line x1="94" y1="76" x2="112" y2="78" stroke="url(#synapseViolet)" />
          <line x1="112" y1="78" x2="122" y2="84" stroke="url(#synapseViolet)" />

          {/* Brain Stem Synapses */}
          <line x1="78" y1="78" x2="76" y2="94" stroke="url(#synapseCyan)" />
          <line x1="94" y1="76" x2="88" y2="96" stroke="url(#synapseCyan)" />
          <line x1="76" y1="94" x2="88" y2="96" stroke="url(#synapseViolet)" />
        </g>

        {/* Glowing Neural Synapse Nodes / Vertices */}
        <g>
          {/* Top Layer Nodes */}
          <circle cx="50" cy="36" r="2.2" fill="#38bdf8" />
          <circle cx="68" cy="28" r="3" fill="#ffffff" filter="url(#neuralGlow)" />
          <circle cx="88" cy="25" r="2.5" fill="#a78bfa" />
          <circle cx="108" cy="30" r="3.2" fill="#ffffff" filter="url(#neuralGlow)" />
          <circle cx="124" cy="42" r="2.4" fill="#38bdf8" />

          {/* Mid-High Layer Nodes */}
          <circle cx="42" cy="52" r="2.4" fill="#818cf8" />
          <circle cx="62" cy="48" r="2.2" fill="#c084fc" />
          <circle cx="78" cy="42" r="3.5" fill="#ffffff" filter="url(#neuralGlow)" />
          <circle cx="92" cy="40" r="2.6" fill="#38bdf8" />
          <circle cx="112" cy="46" r="3.2" fill="#ffffff" filter="url(#neuralGlow)" />
          <circle cx="128" cy="60" r="2.8" fill="#a78bfa" />

          {/* Core Central Hub Nodes (Pulsing key synapses) */}
          <circle cx="52" cy="66" r="2.5" fill="#38bdf8" />
          <circle cx="72" cy="62" r="3.8" fill="#ffffff" filter="url(#neuralGlow)" className="animate-pulse" />
          <circle cx="88" cy="58" r="4.2" fill="#ffffff" filter="url(#neuralGlow)" className="animate-ping" style={{ animationDuration: "3s" }} />
          <circle cx="88" cy="58" r="3" fill="#38bdf8" />
          <circle cx="102" cy="56" r="3" fill="#c084fc" />
          <circle cx="118" cy="68" r="3.5" fill="#ffffff" filter="url(#neuralGlow)" className="animate-pulse" />

          {/* Lower Lobe & Temporal Nodes */}
          <circle cx="62" cy="80" r="2.4" fill="#a78bfa" />
          <circle cx="78" cy="78" r="3.2" fill="#ffffff" filter="url(#neuralGlow)" />
          <circle cx="94" cy="76" r="2.8" fill="#38bdf8" />
          <circle cx="112" cy="78" r="2.8" fill="#c084fc" />
          <circle cx="122" cy="84" r="2.4" fill="#818cf8" />

          {/* Brain Stem Nodes */}
          <circle cx="76" cy="94" r="2.6" fill="#a78bfa" />
          <circle cx="88" cy="96" r="2.8" fill="#38bdf8" />
        </g>

        {/* Ambient Neural Floating Sparkles */}
        <circle cx="40" cy="28" r="1" fill="#ffffff" opacity="0.8" className="animate-pulse" />
        <circle cx="135" cy="32" r="1.2" fill="#38bdf8" opacity="0.9" className="animate-pulse" style={{ animationDelay: "0.8s" }} />
        <circle cx="132" cy="78" r="1" fill="#a78bfa" opacity="0.7" className="animate-pulse" style={{ animationDelay: "1.4s" }} />
        <circle cx="48" cy="88" r="1" fill="#ffffff" opacity="0.8" className="animate-pulse" style={{ animationDelay: "0.5s" }} />
      </svg>
    </div>
  );
};
