import { ShieldPlus } from "lucide-react";
import { LoginForm } from "@/components/login-form";

function ShieldLockMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 34"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 2.2L4.5 6.8V15.4C4.5 22.8 9.4 29.4 16 31.6C22.6 29.4 27.5 22.8 27.5 15.4V6.8L16 2.2Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <rect
        x="11"
        y="14.8"
        width="10"
        height="8"
        rx="1.6"
        fill="currentColor"
      />
      <path
        d="M13 14.8V12.4C13 10.74 14.34 9.4 16 9.4C17.66 9.4 19 10.74 19 12.4V14.8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M16 17.3C15.34 17.3 14.8 17.84 14.8 18.5C14.8 18.95 15.05 19.34 15.42 19.54L15.2 20.8H16.8L16.58 19.54C16.95 19.34 17.2 18.95 17.2 18.5C17.2 17.84 16.66 17.3 16 17.3Z"
        fill="#0d0d0d"
      />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-1 items-center overflow-hidden bg-[#0d0d0d] px-6 py-12 md:px-12">
      {/* Exact diagonal / stripe geometry & faded watermark shield */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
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
          {/* Classic keyhole cutout */}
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

      {/* Left-aligned form column */}
      <div className="relative z-10 mx-auto w-full max-w-[1160px] md:pl-[6%]">
        <section className="w-full max-w-[368px]">
          <div className="flex items-center gap-2.5 text-[#f0f0f0]">
            <ShieldLockMark className="h-[26px] w-[26px] shrink-0" />
            <span className="text-[15px] font-semibold tracking-tight">
              LedgerLock
            </span>
          </div>

          <div className="mt-5 h-px w-4 bg-[#3a3a3a]" />

          <div className="mt-5 space-y-1.5">
            <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.02em] text-[#f2f2f2]">
              Sign in to LedgerLock
            </h1>
            <p className="text-[13px] text-[#7a7a7a]">
              Secure access to your vault
            </p>
          </div>

          <div className="mt-7">
            <LoginForm />
          </div>

          <div className="relative mt-11 flex items-center gap-2 text-[11px] text-[#666666]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[calc(100%+12px)] top-1/2 hidden h-px w-screen bg-[#1f1f1f] md:block"
            />
            <ShieldPlus className="h-3.5 w-3.5 shrink-0 text-[#7a7a7a]" strokeWidth={1.5} />
            <span>Your data is protected and never stored.</span>
          </div>
        </section>
      </div>
    </main>
  );
}
