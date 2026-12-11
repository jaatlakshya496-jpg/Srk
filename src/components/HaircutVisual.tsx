import React, { useEffect, useState } from 'react';
import { Scissors } from 'lucide-react';
import { HaircutDesign } from '../types/studio';

interface HaircutVisualProps {
  design: HaircutDesign;
  className?: string;
  eager?: boolean;
}

interface SkinTone {
  top: string;
  bottom: string;
  shadow: string;
  ear: string;
  lip: string;
}

const SKIN_TONES: SkinTone[] = [
  { top: '#E9CEB0', bottom: '#CEA780', shadow: '#B0845C', ear: '#C99F77', lip: '#B57A67' },
  { top: '#DEC09D', bottom: '#C1966C', shadow: '#A1744D', ear: '#BC8E64', lip: '#AA6F5C' },
  { top: '#CCA078', bottom: '#AD7D54', shadow: '#8C5E39', ear: '#A7764D', lip: '#96604E' },
  { top: '#BA875E', bottom: '#98653E', shadow: '#794A29', ear: '#93603A', lip: '#855241' },
  { top: '#9B6946', bottom: '#794C2C', shadow: '#5B351B', ear: '#744728', lip: '#6C4032' },
];

const HAIR_PALETTES = [
  { base: '#141312', mid: '#211D19', shine: '#D4AF6A' },
  { base: '#181512', mid: '#27211B', shine: '#D4AF6A' },
  { base: '#111111', mid: '#1E1B18', shine: '#B8945A' },
  { base: '#1D1814', mid: '#2C241D', shine: '#D4AF6A' },
];

export const HaircutVisual: React.FC<HaircutVisualProps> = ({
  design,
  className = '',
  eager = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [design.imageUrl]);

  const rawUrl = design.imageUrl?.trim() || '';
  const hasRealImage = Boolean(rawUrl && !imgFailed);
  const webpUrl =
    rawUrl.startsWith('/src/assets/haircuts/') && rawUrl.endsWith('.jpg')
      ? rawUrl.replace(/\.jpg$/i, '.webp')
      : '';

  if (hasRealImage) {
    return (
      <div className={`relative overflow-hidden bg-[#141210] ${className}`}>
        <picture>
          {webpUrl && (
            <source
              srcSet={webpUrl}
              type="image/webp"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 384px"
            />
          )}
          <img
            src={rawUrl}
            alt={`${design.name} (${design.category}) — ${design.hairType} men's haircut style`}
            width={420}
            height={390}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 384px"
            referrerPolicy="no-referrer"
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-[50%_18%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        </picture>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C0B0A]/80 via-transparent to-transparent" />
        <span className="pointer-events-none absolute bottom-2.5 left-3 text-[11px] font-medium tracking-wide text-[#F5F1EA]/90 tabular-nums">
          Style #{String(design.sortOrder).padStart(2, '0')} <span aria-hidden="true">·</span> Studio Lookbook
        </span>
      </div>
    );
  }

  const p = design.silhouetteProfile;
  const uid = design.id.replace(/[^a-z0-9]/gi, '');
  const skin = SKIN_TONES[(design.sortOrder - 1) % SKIN_TONES.length];
  const hair = HAIR_PALETTES[(design.sortOrder - 1) % HAIR_PALETTES.length];

  const lowerName = design.name.toLowerCase();
  const isMohawk = lowerName.includes('mohawk') || lowerName.includes('faux hawk');
  const isComma = lowerName.includes('comma');
  const isEdgar = lowerName.includes('edgar');
  const isBowl = lowerName.includes('bowl');
  const isDesignFade = lowerName.includes('design fade');
  const isBurstFade = lowerName.includes('burst');
  const hasLightStubble = !p.hasBeard && design.sortOrder % 3 === 0;

  // Deterministic subtle face expression & jaw variations across all 70 portraits
  const jawInset = (design.sortOrder % 3) * 1.5; // 0, 1.5, 3
  const browArch = ((design.sortOrder % 4) - 1.5) * 0.8;
  const smileCurve = design.sortOrder % 2 === 0 ? 3.2 : 1.6;
  const irisColors = ['#2A1D15', '#1F1813', '#3A281A', '#241B14'];
  const irisColor = irisColors[design.sortOrder % irisColors.length];

  const fadeY = Math.round(142 - p.fadeHeight * 42);
  const crownTopY = Math.round(64 - p.topVolume * 28);
  const backTailY = Math.round(158 + p.lengthBack * 56);
  const strokeOpacity = 0.22 + (design.sortOrder % 5) * 0.05;

  const renderTopHair = () => {
    if (isMohawk) {
      return (
        <g>
          {/* Tapered bare/close temples */}
          <path
            d={`M117 110 C118 82, 136 74, 144 74 L144 96 C132 98, 122 104, 118 118 Z`}
            fill={hair.base}
            fillOpacity={Math.max(0.18, 0.7 - p.fadeHeight * 0.55)}
          />
          <path
            d={`M203 110 C202 82, 184 74, 176 74 L176 96 C188 98, 198 104, 202 118 Z`}
            fill={hair.base}
            fillOpacity={Math.max(0.18, 0.7 - p.fadeHeight * 0.55)}
          />
          {/* Bold central crest */}
          <path
            d={`M142 94 L144 ${crownTopY + 12} L153 ${crownTopY + 2} L160 ${crownTopY - 2} L168 ${crownTopY + 4} L176 ${crownTopY + 14} L178 94 Q160 88 142 94 Z`}
            fill={hair.base}
            stroke={hair.shine}
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d={`M153 ${crownTopY + 8} Q160 ${crownTopY + 26} 159 88`}
            stroke={hair.shine}
            strokeOpacity="0.45"
            strokeWidth="1.1"
            fill="none"
          />
        </g>
      );
    }

    if (isComma) {
      return (
        <g>
          <path
            d={`M115 114 C112 ${crownTopY + 12}, 136 ${crownTopY}, 164 ${crownTopY + 2} C194 ${crownTopY + 4}, 208 82, 204 114 C196 96, 180 88, 160 90 C145 92, 140 108, 152 114 C138 114, 128 102, 124 94 C120 100, 118 108, 115 114 Z`}
            fill={hair.base}
            stroke={hair.shine}
            strokeOpacity="0.6"
            strokeWidth="1.2"
          />
          <path
            d={`M144 ${crownTopY + 14} C138 88, 138 104, 150 112`}
            fill="none"
            stroke={hair.shine}
            strokeOpacity="0.55"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>
      );
    }

    if (isEdgar || isBowl) {
      return (
        <g>
          <path
            d={`M116 108 C114 ${crownTopY + 14}, 134 ${crownTopY + 2}, 160 ${crownTopY + 2} C186 ${crownTopY + 2}, 206 ${crownTopY + 14}, 204 108 L194 102 L126 102 Z`}
            fill={hair.base}
            stroke={hair.shine}
            strokeOpacity="0.65"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <line
            x1="126"
            y1="101"
            x2="194"
            y2="101"
            stroke={hair.shine}
            strokeOpacity="0.5"
            strokeWidth="1"
          />
        </g>
      );
    }

    switch (p.partStyle) {
      case 'buzz':
        return (
          <g>
            <path
              d={`M118 108 C119 72, 201 72, 202 108 C194 94, 184 90, 160 90 C136 90, 126 94, 118 108 Z`}
              fill={hair.base}
              stroke={hair.shine}
              strokeOpacity="0.5"
              strokeWidth="1.1"
            />
            {/* Crisp hairline shape-up */}
            <path
              d="M124 96 L130 90 L190 90 L196 96"
              fill="none"
              stroke={hair.shine}
              strokeOpacity="0.45"
              strokeWidth="0.9"
            />
          </g>
        );
      case 'slick':
        return (
          <g>
            <path
              d={`M115 112 C111 ${crownTopY + 12}, 134 ${crownTopY - 4}, 178 ${crownTopY + 2} C204 ${crownTopY + 6}, 208 88, 204 114 C196 94, 182 88, 160 88 C138 88, 124 94, 115 112 Z`}
              fill={hair.base}
              stroke={hair.shine}
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
            <path
              d={`M128 ${crownTopY + 18} Q160 ${crownTopY + 6} 194 ${crownTopY + 18}`}
              stroke={hair.shine}
              strokeOpacity="0.55"
              strokeWidth="1.1"
              fill="none"
            />
            <path
              d={`M126 ${crownTopY + 28} Q160 ${crownTopY + 16} 194 ${crownTopY + 28}`}
              stroke={hair.shine}
              strokeOpacity="0.35"
              strokeWidth="1"
              fill="none"
            />
          </g>
        );
      case 'center':
        return (
          <g>
            <path
              d={`M114 118 C110 ${crownTopY + 12}, 144 ${crownTopY + 2}, 160 ${crownTopY + 12} C176 ${crownTopY + 2}, 210 ${crownTopY + 12}, 206 118 C196 102, 178 92, 160 88 C142 92, 124 102, 114 118 Z`}
              fill={hair.base}
              stroke={hair.shine}
              strokeOpacity="0.62"
              strokeWidth="1.2"
            />
            {/* Soft curtain tendrils framing temples */}
            <path
              d="M158 88 C148 92, 134 102, 124 116"
              fill="none"
              stroke={hair.shine}
              strokeOpacity="0.45"
              strokeWidth="1.1"
            />
            <path
              d="M162 88 C172 92, 186 102, 196 116"
              fill="none"
              stroke={hair.shine}
              strokeOpacity="0.45"
              strokeWidth="1.1"
            />
          </g>
        );
      case 'forward':
        return (
          <g>
            <path
              d={`M116 110 C115 ${crownTopY + 10}, 142 ${crownTopY + 2}, 182 ${crownTopY + 6} C202 ${crownTopY + 10}, 206 90, 204 110 L194 98 L178 103 L162 98 L146 104 L130 98 Z`}
              fill={hair.base}
              stroke={hair.shine}
              strokeOpacity="0.62"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d={`M134 ${crownTopY + 16} Q160 ${crownTopY + 12} 186 ${crownTopY + 18}`}
              stroke={hair.shine}
              strokeOpacity="0.42"
              strokeWidth="1"
              fill="none"
            />
          </g>
        );
      case 'left':
      case 'right': {
        const isLeft = p.partStyle === 'left';
        return (
          <g>
            <path
              d={
                isLeft
                  ? `M115 112 C112 ${crownTopY + 14}, 140 ${crownTopY}, 190 ${crownTopY + 6} C207 ${crownTopY + 10}, 207 90, 204 112 C194 95, 178 88, 152 90 C134 92, 122 98, 115 112 Z`
                  : `M115 112 C113 90, 113 ${crownTopY + 10}, 130 ${crownTopY + 6} C180 ${crownTopY}, 208 ${crownTopY + 14}, 205 112 C198 98, 186 92, 168 90 C142 88, 126 95, 115 112 Z`
              }
              fill={hair.base}
              stroke={hair.shine}
              strokeOpacity="0.62"
              strokeWidth="1.2"
            />
            <path
              d={
                isLeft
                  ? `M132 ${crownTopY + 14} Q162 ${crownTopY + 10} 192 ${crownTopY + 22}`
                  : `M188 ${crownTopY + 14} Q158 ${crownTopY + 10} 128 ${crownTopY + 22}`
              }
              stroke={hair.shine}
              strokeOpacity="0.5"
              strokeWidth="1.15"
              fill="none"
            />
          </g>
        );
      }
      default:
        // Textured / Quiff / Choppy layers
        return (
          <g>
            <path
              d={`M115 112 C114 90, 120 ${crownTopY + 18}, 134 ${crownTopY + 8} L148 ${crownTopY + 14} L162 ${crownTopY} L176 ${crownTopY + 12} L190 ${crownTopY + 6} C204 ${crownTopY + 16}, 206 90, 204 112 C196 96, 182 90, 160 90 C138 90, 124 96, 115 112 Z`}
              fill={hair.base}
              stroke={hair.shine}
              strokeOpacity="0.62"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path
              d={`M142 ${crownTopY + 18} L152 ${crownTopY + 28} M164 ${crownTopY + 14} L170 ${crownTopY + 26} M180 ${crownTopY + 18} L184 ${crownTopY + 28}`}
              stroke={hair.shine}
              strokeOpacity="0.45"
              strokeWidth="1.05"
              strokeLinecap="round"
            />
          </g>
        );
    }
  };

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-[#141210] border-b border-[#E8DFD1]/10 ${className}`}
    >
      <svg
        viewBox="0 0 320 240"
        className="h-full w-full select-none"
        role="img"
        aria-label={`${design.name} haircut portrait illustration`}
      >
        <defs>
          <radialGradient id={`glow-${uid}`} cx="50%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#D4AF6A" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#141210" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`skin-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skin.top} />
            <stop offset="100%" stopColor={skin.bottom} />
          </linearGradient>
          <linearGradient id={`fade-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={hair.base} stopOpacity="0.88" />
            <stop offset="65%" stopColor={hair.base} stopOpacity="0.32" />
            <stop offset="100%" stopColor={hair.base} stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="320" height="240" fill="#141210" />
        <rect width="320" height="240" fill={`url(#glow-${uid})`} />

        {/* Subtle editorial halo arc */}
        <circle
          cx="160"
          cy="126"
          r={82 + (design.sortOrder % 3) * 3}
          fill="none"
          stroke="#D4AF6A"
          strokeOpacity={strokeOpacity}
          strokeWidth="0.75"
          strokeDasharray="4 6"
          transform={`rotate(${p.accentAngle} 160 126)`}
        />

        {/* Back / nape hair silhouette for medium, long, mullet, wolf cut */}
        {p.lengthBack > 0.28 && (
          <g>
            <path
              d={`M114 112 C102 150, 102 ${backTailY - 8}, 116 ${backTailY} L204 ${backTailY} C218 ${backTailY - 8}, 218 150, 206 112 Z`}
              fill={hair.base}
              stroke={hair.shine}
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            <path
              d={`M110 144 Q106 172 114 ${backTailY - 6} M210 144 Q214 172 206 ${backTailY - 6}`}
              fill="none"
              stroke={hair.shine}
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          </g>
        )}

        {/* Shoulders & tailored dark studio tee */}
        <path
          d="M94 240 C102 208, 126 198, 160 198 C194 198, 218 208, 226 240 Z"
          fill="#1B1B1B"
          stroke="#FFFFFF"
          strokeOpacity="0.08"
          strokeWidth="1"
        />
        <path
          d="M137 199 Q160 214 183 199"
          fill="none"
          stroke="#D4AF6A"
          strokeOpacity="0.45"
          strokeWidth="1.3"
        />

        {/* Neck & jaw cast shadow */}
        <path
          d="M142 180 L141 206 C141 215, 179 215, 179 206 L178 180 Z"
          fill={skin.bottom}
        />
        <ellipse cx="160" cy="189" rx="17" ry="6" fill="#000000" opacity="0.24" />

        {/* Ears with inner shadow */}
        <g>
          <ellipse cx="115.5" cy="130" rx="4.5" ry="9" fill={skin.ear} stroke={skin.shadow} strokeWidth="0.8" />
          <path d="M115 126 Q113.5 130 115.5 134" fill="none" stroke={skin.shadow} strokeWidth="0.9" />
          <ellipse cx="204.5" cy="130" rx="4.5" ry="9" fill={skin.ear} stroke={skin.shadow} strokeWidth="0.8" />
          <path d="M205 126 Q206.5 130 204.5 134" fill="none" stroke={skin.shadow} strokeWidth="0.9" />
        </g>

        {/* Face & sculpted jawline */}
        <path
          d={`M117 110 C117 74, 203 74, 203 110 L${201 - jawInset} 142 C${199 - jawInset} 168, 181 187, 160 189 C139 187, ${121 + jawInset} 168, ${119 + jawInset} 142 Z`}
          fill={`url(#skin-${uid})`}
          stroke={skin.shadow}
          strokeOpacity="0.5"
          strokeWidth="1"
        />

        {/* Subtle cheek & temple facial planes */}
        <path
          d="M122 132 Q128 156 144 173"
          fill="none"
          stroke={skin.shadow}
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M198 132 Q192 156 176 173"
          fill="none"
          stroke={skin.shadow}
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Temple fade / sideburn graduation */}
        <path
          d={`M117 104 L118 ${fadeY + 14} L125 ${fadeY + 14} L124 104 Z M196 104 L195 ${fadeY + 14} L202 ${fadeY + 14} L203 104 Z`}
          fill={`url(#fade-${uid})`}
        />

        {/* Burst fade radial curve or Design Fade razor linework */}
        {isBurstFade && (
          <path
            d="M116 116 Q125 128 117 140 M204 116 Q195 128 203 140"
            fill="none"
            stroke="#D4AF6A"
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
        )}
        {isDesignFade && (
          <path
            d="M120 112 L126 116 L119 121"
            fill="none"
            stroke="#D4AF6A"
            strokeOpacity="0.9"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        )}

        {/* Light designer stubble on select non-beard cuts */}
        {hasLightStubble && (
          <path
            d={`M121 146 C${123 + jawInset} 169, 140 186, 160 188 C180 186, ${197 - jawInset} 169, 199 146 L193 152 C188 168, 174 179, 160 179 C146 179, 132 168, 127 152 Z`}
            fill={hair.base}
            fillOpacity="0.16"
          />
        )}

        {/* Eyebrows */}
        <path
          d={`M130 ${113 + browArch} Q140 ${108.5 - browArch} 151 112.5`}
          fill="none"
          stroke={hair.base}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d={`M169 112.5 Q180 ${108.5 - browArch} 190 ${113 + browArch}`}
          fill="none"
          stroke={hair.base}
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Eyes with upper lash line, iris, pupil, and bright catchlight */}
        <g>
          {/* Left eye */}
          <ellipse cx="141" cy="124.5" rx="6.2" ry="3.4" fill="#F4EFEA" />
          <circle cx="141" cy="124.5" r="2.9" fill={irisColor} />
          <circle cx="141" cy="124.5" r="1.4" fill="#0C0B0A" />
          <circle cx="142.2" cy="123.3" r="0.95" fill="#FFFFFF" />
          <path d="M134 123.5 Q141 119.5 148 123.8" fill="none" stroke="#181411" strokeWidth="1.5" strokeLinecap="round" />

          {/* Right eye */}
          <ellipse cx="179" cy="124.5" rx="6.2" ry="3.4" fill="#F4EFEA" />
          <circle cx="179" cy="124.5" r="2.9" fill={irisColor} />
          <circle cx="179" cy="124.5" r="1.4" fill="#0C0B0A" />
          <circle cx="180.2" cy="123.3" r="0.95" fill="#FFFFFF" />
          <path d="M172 123.8 Q179 119.5 186 123.5" fill="none" stroke="#181411" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Sculpted nose bridge & tip */}
        <path
          d="M159 124 L156.5 142 Q160 146.5 164 143"
          fill="none"
          stroke={skin.shadow}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M154.5 143.5 Q160 147 165.5 143.5"
          fill="none"
          stroke={skin.shadow}
          strokeOpacity="0.65"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Mustache & Beard if beard combination */}
        {p.hasBeard && (
          <g>
            {/* Groomed beard covering lower cheeks, jawline & chin */}
            <path
              d={`M118 134 L123 136 C128 148, 138 153, 152 153 L168 153 C182 153, 192 148, 197 136 L202 134 L${200 - jawInset} 152 C${198 - jawInset} ${176 + p.beardThickness * 14}, 180 ${192 + p.beardThickness * 16}, 160 ${194 + p.beardThickness * 17} C140 ${192 + p.beardThickness * 16}, ${122 + jawInset} ${176 + p.beardThickness * 14}, ${120 + jawInset} 152 Z`}
              fill={hair.base}
              stroke={hair.shine}
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            {/* Mouth cutout inside full beard so lips stay clear */}
            <ellipse cx="160" cy="161" rx="12.5" ry="6.2" fill={skin.bottom} />
            {/* Crisp mustache */}
            <path
              d="M144 156 Q152 151.5 160 154 Q168 151.5 176 156 Q168 158 160 157 Q152 158 144 156 Z"
              fill={hair.base}
            />
            {/* Subtle beard contour highlights */}
            <path
              d="M146 178 Q160 185 174 178"
              fill="none"
              stroke={hair.shine}
              strokeOpacity="0.32"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Lips / confident expression */}
        <g>
          <path
            d={`M149.5 160 Q155 157.8 160 159.2 Q165 157.8 170.5 160 Q160 ${160 + smileCurve} 149.5 160 Z`}
            fill={skin.lip}
          />
          <path
            d={`M150.5 160 Q160 ${160.8 + smileCurve * 0.75} 169.5 160`}
            fill="none"
            stroke="#5D352B"
            strokeOpacity="0.55"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
        </g>

        {/* Top haircut geometry */}
        {renderTopHair()}

        {/* Subtle design index */}
        <text
          x="16"
          y="24"
          fill="#A89F91"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
          letterSpacing="0.06em"
        >
          #{String(design.sortOrder).padStart(2, '0')}
        </text>
      </svg>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-[#0C0B0A]/90 via-[#0C0B0A]/40 to-transparent px-3 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A89F91]">
          <Scissors className="h-3 w-3 text-[#D4AF6A]" aria-hidden="true" />
          Sample Reference
        </span>
        <span className="text-[11px] font-mono tabular-nums text-[#D4AF6A]/85">
          Fade {Math.round(p.fadeHeight * 100)}%
        </span>
      </div>
    </div>
  );
};
