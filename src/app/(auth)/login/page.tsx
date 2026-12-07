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
      <circle cx="16" cy="18.6" r="1.15" fill="#0d0d0d" />
    </svg>
  );
}

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen flex-1 items-center overflow-hidden bg-[#0d0d0d] px-6 py-12 md:px-12">
      {/* Exact diagonal / stripe geometry & watermark shield */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="bgSheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#141414" />
            <stop offset="45%" stopColor="#0e0e0e" />
            <stop offset="100%" stopColor="#0a0a0a" />
          </linearGradient>
          <linearGradient id="rightFacet" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#141414" />
            <stop offset="100%" stopColor="#0d0d0d" />
          </linearGradient>
        </defs>

        <rect width="1440" height="900" fill="url(#bgSheen)" />

        {/* Top-left 3 diagonal / stripes */}
        <polygon points="0,0 78,0 0,88" fill="#222222" opacity="0.65" />
        <polygon points="102,0 132,0 0,148 0,114" fill="#2a2a2a" opacity="0.55" />
        <polygon points="154,0 174,0 0,196 0,173" fill="#262626" opacity="0.45" />

        {/* Right-side diagonal / plane */}
        <polygon points="1220,0 1440,0 1440,900 740,900" fill="url(#rightFacet)" />

        {/* Bottom-right 3 diagonal / stripes */}
        <polygon points="1440,420 1440,515 1095,900 1010,900" fill="#1c1c1c" opacity="0.85" />
        <polygon points="1440,560 1440,606 1176,900 1134,900" fill="#272727" opacity="0.7" />
        <polygon points="1440,640 1440,668 1232,900 1207,900" fill="#222222" opacity="0.6" />

        {/* Large faint upright shield-with-lock watermark on the right */}
        <g transform="translate(1015, 290)" opacity="0.06">
          <path
            d="M150 18L42 62V144C42 214 88 276 150 296C212 276 258 214 258 144V62L150 18Z"
            stroke="#ffffff"
            strokeWidth="20"
            strokeLinejoin="round"
            fill="none"
          />
          <rect x="103" y="138" width="94" height="74" rx="14" fill="#ffffff" />
          <path
            d="M122 138V115C122 99.5 134.5 87 150 87C165.5 87 178 99.5 178 115V138"
            stroke="#ffffff"
            strokeWidth="18"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="150" cy="173" r="10" fill="#0d0d0d" />
        </g>
      </svg>

      {/* Left-aligned form column */}
      <div className="relative z-10 w-full max-w-[1160px] mx-auto md:pl-[6%]">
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
