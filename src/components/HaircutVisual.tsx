import React, { useState } from 'react';
import { Scissors } from 'lucide-react';
import { HaircutDesign } from '../types/studio';

interface HaircutVisualProps {
  design: HaircutDesign;
  className?: string;
}

export const HaircutVisual: React.FC<HaircutVisualProps> = ({ design, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const hasRealImage = Boolean(design.imageUrl && design.imageUrl.trim() && !imgFailed);

  if (hasRealImage) {
    return (
      <div className={`relative overflow-hidden bg-[#161616] ${className}`}>
        <img
          src={design.imageUrl}
          alt={`${design.name} haircut reference`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101010]/70 via-transparent to-transparent" />
        <span className="pointer-events-none absolute bottom-2.5 left-3 text-[11px] font-medium tracking-wide text-[#F5F5F5]/80">
          {design.imageIsPlaceholder ? 'Sample Reference' : 'Studio Lookbook Reference'}
        </span>
      </div>
    );
  }

  // Unique bespoke architectural haircut blueprint illustration per design ID
  const p = design.silhouetteProfile;
  const uid = design.id.replace(/[^a-z0-9]/gi, '');
  const fadeY = Math.round(170 - p.fadeHeight * 72);
  const crownTopY = Math.round(78 - p.topVolume * 34);
  const backTailY = Math.round(156 + p.lengthBack * 58);
  const strokeOpacity = 0.25 + ((design.sortOrder % 5) * 0.06);

  // Subtle unique hairline stroke variation per partStyle
  const renderTopHair = () => {
    switch (p.partStyle) {
      case 'buzz':
        return (
          <path
            d={`M114 ${crownTopY + 26} C118 ${crownTopY + 4}, 202 ${crownTopY + 4}, 206 ${crownTopY + 26} L204 128 L116 128 Z`}
            fill="#1D1B18"
            stroke="#C7A46A"
            strokeWidth="1.5"
          />
        );
      case 'slick':
        return (
          <g>
            <path
              d={`M112 126 C108 ${crownTopY + 12}, 136 ${crownTopY - 8}, 192 ${crownTopY + 4} C216 ${crownTopY + 10}, 216 112, 206 130 L112 126 Z`}
              fill="#1E1C18"
              stroke="#C7A46A"
              strokeWidth="1.5"
            />
            <path d={`M126 ${crownTopY + 16} Q162 ${crownTopY + 4} 200 ${crownTopY + 18}`} stroke="#C7A46A" strokeOpacity="0.6" strokeWidth="1.2" fill="none" />
            <path d={`M122 ${crownTopY + 26} Q164 ${crownTopY + 13} 202 ${crownTopY + 28}`} stroke="#C7A46A" strokeOpacity="0.4" strokeWidth="1" fill="none" />
          </g>
        );
      case 'center':
        return (
          <g>
            <path
              d={`M110 132 C104 ${crownTopY + 8}, 148 ${crownTopY}, 160 ${crownTopY + 10} C172 ${crownTopY}, 216 ${crownTopY + 8}, 210 132 L198 148 Q160 112 122 148 Z`}
              fill="#1E1C18"
              stroke="#C7A46A"
              strokeWidth="1.5"
            />
            <line x1="160" y1={crownTopY + 8} x2="160" y2="118" stroke="#C7A46A" strokeWidth="1.2" strokeDasharray="3 3" />
          </g>
        );
      case 'forward':
        return (
          <g>
            <path
              d={`M112 124 C112 ${crownTopY + 8}, 146 ${crownTopY}, 196 ${crownTopY + 8} C214 ${crownTopY + 14}, 212 114, 206 126 L120 128 Z`}
              fill="#1E1C18"
              stroke="#C7A46A"
              strokeWidth="1.5"
            />
            <line x1="120" y1="120" x2="196" y2="120" stroke="#C7A46A" strokeOpacity="0.7" strokeWidth="1.2" />
          </g>
        );
      case 'left':
      case 'right': {
        const dir = p.partStyle === 'left' ? 1 : -1;
        return (
          <g>
            <path
              d={`M112 126 C110 ${crownTopY + 6}, 150 ${crownTopY - 4}, 202 ${crownTopY + 10} C214 ${crownTopY + 18}, 212 114, 206 128 L114 128 Z`}
              fill="#1E1C18"
              stroke="#C7A46A"
              strokeWidth="1.5"
            />
            <line
              x1={160 - dir * 24}
              y1={crownTopY + 10}
              x2={160 + dir * 28}
              y2={crownTopY + 26}
              stroke="#C7A46A"
              strokeOpacity="0.7"
              strokeWidth="1.3"
            />
          </g>
        );
      }
      default:
        return (
          <g>
            <path
              d={`M112 126 L120 ${crownTopY + 18} L136 ${crownTopY + 6} L152 ${crownTopY + 16} L168 ${crownTopY + 2} L184 ${crownTopY + 14} L200 ${crownTopY + 8} L208 128 Z`}
              fill="#1E1C18"
              stroke="#C7A46A"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-[#151515] border-b border-white/10 ${className}`}
    >
      <svg
        viewBox="0 0 320 240"
        className="h-full w-full select-none"
        role="img"
        aria-label={`${design.name} sample style illustration`}
      >
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="42%" r="55%">
            <stop offset="0%" stopColor="#C7A46A" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#151515" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`fade-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C7A46A" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#C7A46A" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        <rect width="320" height="240" fill="#151515" />
        <rect width="320" height="240" fill={`url(#glow-${uid})`} />

        {/* Architectural calibration arc */}
        <circle
          cx="160"
          cy="122"
          r={76 + (design.sortOrder % 3) * 4}
          fill="none"
          stroke="#C7A46A"
          strokeOpacity={strokeOpacity}
          strokeWidth="0.75"
          strokeDasharray="4 6"
          transform={`rotate(${p.accentAngle} 160 122)`}
        />

        {/* Back/nape length silhouette when medium or long */}
        {p.lengthBack > 0.28 && (
          <path
            d={`M114 126 C106 165, 108 ${backTailY - 10}, 122 ${backTailY} L198 ${backTailY} C212 ${backTailY - 10}, 214 165, 206 126 Z`}
            fill="#1A1815"
            stroke="#C7A46A"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
        )}

        {/* Head & jawline contour */}
        <path
          d="M118 118 C118 82, 202 82, 202 118 L202 152 C202 182, 182 204, 160 206 C138 204, 118 182, 118 152 Z"
          fill="#1A1A1A"
          stroke="#F5F5F5"
          strokeOpacity="0.28"
          strokeWidth="1.3"
        />

        {/* Neck */}
        <path
          d="M142 198 L140 226 M178 198 L180 226"
          stroke="#F5F5F5"
          strokeOpacity="0.18"
          strokeWidth="1.2"
        />

        {/* Fade graduation zone */}
        <path
          d={`M118 ${fadeY} L118 164 L128 164 L128 ${fadeY} Z M192 ${fadeY} L192 164 L202 ${fadeY} Z`}
          fill={`url(#fade-${uid})`}
        />
        <line
          x1="96"
          y1={fadeY}
          x2="114"
          y2={fadeY}
          stroke="#C7A46A"
          strokeOpacity="0.55"
          strokeWidth="1"
        />

        {/* Beard contour if beard combination */}
        {p.hasBeard && (
          <path
            d={`M118 148 Q134 164 160 166 Q186 164 202 148 L202 162 C202 ${186 + p.beardThickness * 16}, 182 ${206 + p.beardThickness * 16}, 160 ${208 + p.beardThickness * 18} C138 ${206 + p.beardThickness * 16}, 118 ${186 + p.beardThickness * 16}, 118 162 Z`}
            fill="#1D1A15"
            stroke="#C7A46A"
            strokeWidth="1.4"
          />
        )}

        {/* Top silhouette */}
        {renderTopHair()}

        {/* Subtle design index */}
        <text
          x="18"
          y="26"
          fill="#A7A7A7"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.06em"
        >
          #{String(design.sortOrder).padStart(2, '0')}
        </text>
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#101010]/90 via-[#101010]/40 to-transparent px-3 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A7A7A7]">
          <Scissors className="h-3 w-3 text-[#C7A46A]" aria-hidden="true" />
          Sample Reference
        </span>
        <span className="text-[11px] font-mono tabular-nums text-[#C7A46A]/85">
          Fade {Math.round(p.fadeHeight * 100)}%
        </span>
      </div>
    </div>
  );
};
