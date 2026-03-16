interface RockyLogoProps {
  size?: number;
  className?: string;
}

export function RockyLogo({ size = 120, className = "" }: RockyLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* ── Antenna stem ── */}
      <line
        x1="100" y1="18"
        x2="100" y2="52"
        stroke="#4a7c0e"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* ── Antenna orb glow (outer) ── */}
      <circle cx="100" cy="13" r="13" fill="#c6f135" opacity="0.35" />
      {/* ── Antenna orb (mid) ── */}
      <circle cx="100" cy="13" r="9" fill="#a8e619" />
      {/* ── Antenna orb shine ── */}
      <circle cx="97" cy="10" r="3" fill="#deff7a" opacity="0.9" />

      {/* ── Head — alien egg shape ── */}
      <ellipse cx="100" cy="122" rx="78" ry="72" fill="#6dbe0f" />

      {/* ── Head highlight (top sheen) ── */}
      <ellipse cx="100" cy="82" rx="42" ry="18" fill="#8fdd2a" opacity="0.4" />

      {/* ── Face plate ── */}
      <rect x="38" y="90" width="124" height="82" rx="22" fill="#f0fff0" />

      {/* ── Left eye — big alien oval ── */}
      <ellipse cx="71" cy="124" rx="17" ry="20" fill="#6dbe0f" />
      {/* left eye shine */}
      <ellipse cx="66" cy="118" rx="5" ry="6" fill="white" opacity="0.7" />

      {/* ── Right eye — big alien oval ── */}
      <ellipse cx="129" cy="124" rx="17" ry="20" fill="#6dbe0f" />
      {/* right eye shine */}
      <ellipse cx="124" cy="118" rx="5" ry="6" fill="white" opacity="0.7" />

      {/* ── Smile ── */}
      <path
        d="M 78 154 Q 100 170 122 154"
        stroke="#6dbe0f"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />

      {/* ── Cheek blushes ── */}
      <ellipse cx="52" cy="148" rx="10" ry="6" fill="#a8e619" opacity="0.45" />
      <ellipse cx="148" cy="148" rx="10" ry="6" fill="#a8e619" opacity="0.45" />

      {/* ── Ear bumps (alien side protrusions) ── */}
      <ellipse cx="22" cy="118" rx="9" ry="14" fill="#5aad0a" />
      <ellipse cx="178" cy="118" rx="9" ry="14" fill="#5aad0a" />
    </svg>
  );
}
