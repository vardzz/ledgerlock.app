export function AuthBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
    >
      <defs>
        <linearGradient id="bgSheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#161616" />
          <stop offset="42%" stopColor="#0e0e0e" />
          <stop offset="100%" stopColor="#080808" />
        </linearGradient>
        <linearGradient id="rightFacet" x1="0%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#171717" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#0f0f0f" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#090909" stopOpacity="1" />
        </linearGradient>
        <linearGradient id="shieldFade" x1="12%" y1="8%" x2="82%" y2="84%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="48%" stopColor="#ffffff" stopOpacity="0.065" />
          <stop offset="82%" stopColor="#ffffff" stopOpacity="0.015" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="stripeBright" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#3a3a3a" stopOpacity="0.72" />
          <stop offset="55%" stopColor="#262626" stopOpacity="0.62" />
          <stop offset="100%" stopColor="#171717" stopOpacity="0.45" />
        </linearGradient>
        <linearGradient id="stripeMid" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#323232" stopOpacity="0.65" />
          <stop offset="60%" stopColor="#212121" stopOpacity="0.52" />
          <stop offset="100%" stopColor="#141414" stopOpacity="0.35" />
        </linearGradient>
      </defs>

      <rect width="1440" height="900" fill="url(#bgSheen)" />

      {/* Top-left 3 diagonal / stripes */}
      <polygon points="0,0 78,0 0,88" fill="#222222" opacity="0.65" />
      <polygon points="102,0 132,0 0,148 0,114" fill="#2a2a2a" opacity="0.55" />
      <polygon points="154,0 174,0 0,196 0,173" fill="#262626" opacity="0.45" />

      {/* Right-side diagonal / plane */}
      <polygon points="1220,0 1440,0 1440,900 735,900" fill="url(#rightFacet)" />

      {/* Large faded upright shield-with-lock watermark (behind lower-right stripe band) */}
      <g transform="translate(970, 260) scale(1.12)">
        <path
          d="M150 16L40 62V146C40 218 87 282 150 302C213 282 260 218 260 146V62L150 16Z"
          stroke="url(#shieldFade)"
          strokeWidth="22"
          strokeLinejoin="round"
          fill="none"
        />
        <rect
          x="104"
          y="142"
          width="92"
          height="72"
          rx="14"
          fill="url(#shieldFade)"
        />
        <path
          d="M123 142V118C123 102.5 135 90 150 90C165 90 177 102.5 177 118V142"
          stroke="url(#shieldFade)"
          strokeWidth="19"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M150 162C143.4 162 138 167.4 138 174C138 178.4 140.4 182.2 144 184.3L142 197H158L156 184.3C159.6 182.2 162 178.4 162 174C162 167.4 156.6 162 150 162Z"
          fill="#0c0c0c"
        />
      </g>

      {/* Bottom-right overlapping diagonal / bands */}
      <polygon points="1440,260 1440,900 945,900" fill="#0b0b0b" opacity="0.92" />
      <polygon points="1440,340 1440,422 1030,900 958,900" fill="#181818" opacity="0.9" />
      <polygon points="1440,446 1440,510 1106,900 1052,900" fill="url(#stripeBright)" />
      <polygon points="1440,545 1440,586 1170,900 1134,900" fill="url(#stripeMid)" />
      <polygon points="1440,624 1440,652 1228,900 1204,900" fill="#252525" opacity="0.6" />
    </svg>
  );
}
