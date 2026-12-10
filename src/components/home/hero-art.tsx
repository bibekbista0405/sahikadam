// Decorative hero picture: a file with documents, a tick list and the
// "तयार" stamp, in front of a Himalayan ridge. Generic shapes only; no
// government emblems are drawn.
export function HeroArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 340" className={className} aria-hidden="true" focusable="false">
      <path
        d="M0 250 L48 196 L74 214 L120 150 L148 176 L196 104 L232 150 L262 128 L304 178 L338 146 L380 196 L420 170 L420 340 L0 340Z"
        fill="#e7edf7"
      />
      <path d="M196 104 L184 122 L196 116 L208 126Z M120 150 L112 162 L121 158 L130 165Z" fill="#ffffff" />
      <path d="M0 286 Q110 262 210 280 T420 270 L420 340 L0 340Z" fill="#dbe4f1" />

      <path d="M78 120 h86 l14 16 h150 a10 10 0 0 1 10 10 v150 a10 10 0 0 1 -10 10 h-250 a10 10 0 0 1 -10 -10 v-166 a10 10 0 0 1 10 -10Z" fill="#9fb3d1" />

      <g transform="rotate(-6 190 140)">
        <rect x="104" y="92" width="132" height="92" rx="8" fill="#ffffff" stroke="#c9d2df" />
        <rect x="116" y="106" width="34" height="42" rx="4" fill="#e7edf7" />
        <circle cx="133" cy="121" r="8" fill="#b7c6dd" />
        <rect x="160" y="110" width="62" height="7" rx="3.5" fill="#102a54" />
        <rect x="160" y="124" width="48" height="6" rx="3" fill="#c9d2df" />
        <rect x="160" y="136" width="56" height="6" rx="3" fill="#c9d2df" />
        <rect x="116" y="160" width="106" height="6" rx="3" fill="#e39b12" />
      </g>

      <g transform="rotate(8 280 120)">
        <rect x="236" y="62" width="82" height="112" rx="8" fill="#102a54" />
        <circle cx="277" cy="104" r="17" fill="none" stroke="#e39b12" strokeWidth="3" />
        <rect x="254" y="134" width="46" height="6" rx="3" fill="#e39b12" />
        <rect x="262" y="146" width="30" height="5" rx="2.5" fill="#5d79a6" />
      </g>

      <path d="M66 176 h276 a10 10 0 0 1 10 10 v110 a10 10 0 0 1 -10 10 h-276 a10 10 0 0 1 -10 -10 v-110 a10 10 0 0 1 10 -10Z" fill="#ffffff" stroke="#c9d2df" />
      <g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(84 ${200 + i * 30})`}>
            <circle cx="10" cy="8" r="10" fill={i < 2 ? '#1c7a4c' : '#ffffff'} stroke={i < 2 ? '#1c7a4c' : '#102a54'} strokeWidth="2" />
            {i < 2 && <path d="M5 8 l3.5 3.5 L15 4.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />}
            <rect x="30" y="4" width={i === 1 ? 96 : 124} height="8" rx="4" fill={i < 2 ? '#c9d2df' : '#102a54'} />
          </g>
        ))}
      </g>

      <g transform="rotate(-9 300 250)">
        <rect x="248" y="214" width="108" height="64" rx="8" fill="none" stroke="#c3122f" strokeWidth="4" />
        <rect x="255" y="221" width="94" height="50" rx="5" fill="none" stroke="#c3122f" strokeWidth="1.5" />
        <text x="302" y="252" textAnchor="middle" fill="#c3122f" fontSize="26" fontWeight="800" fontFamily="var(--font-mukta), sans-serif">तयार</text>
        <text x="302" y="266" textAnchor="middle" fill="#c3122f" fontSize="10" fontWeight="700" fontFamily="var(--font-mukta), sans-serif">READY</text>
      </g>
    </svg>
  )
}
