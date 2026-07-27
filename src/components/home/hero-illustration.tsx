/**
 * Brand illustration: balcony with a solar module — clean geometric SVG in
 * brand colors instead of interchangeable stock photography.
 */
export function HeroIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 400"
      role="img"
      aria-label="Illustration eines Balkons mit Solarmodul am Geländer"
      className={className}
    >
      <rect width="520" height="400" rx="16" fill="var(--sk-sky-soft)" />
      {/* Sun */}
      <circle cx="420" cy="80" r="36" fill="#FFD976" />
      <g stroke="#FFD976" strokeWidth="5" strokeLinecap="round">
        <line x1="420" y1="24" x2="420" y2="10" />
        <line x1="420" y1="136" x2="420" y2="150" />
        <line x1="364" y1="80" x2="350" y2="80" />
        <line x1="476" y1="80" x2="490" y2="80" />
        <line x1="381" y1="41" x2="371" y2="31" />
        <line x1="459" y1="119" x2="469" y2="129" />
        <line x1="459" y1="41" x2="469" y2="31" />
        <line x1="381" y1="119" x2="371" y2="129" />
      </g>
      {/* Building */}
      <rect x="60" y="60" width="240" height="340" fill="#ffffff" />
      <rect x="60" y="60" width="240" height="340" fill="var(--sk-sky)" opacity="0.35" />
      {/* Windows */}
      <rect x="90" y="90" width="60" height="70" rx="4" fill="var(--sk-sky)" />
      <rect x="190" y="90" width="60" height="70" rx="4" fill="var(--sk-sky)" />
      <rect x="190" y="210" width="60" height="80" rx="4" fill="var(--sk-sky)" />
      {/* Balcony door */}
      <rect x="90" y="200" width="60" height="100" rx="4" fill="var(--sk-navy)" opacity="0.85" />
      {/* Balcony floor */}
      <rect x="70" y="298" width="200" height="12" rx="3" fill="var(--sk-navy)" />
      {/* Railing */}
      <g stroke="var(--sk-navy)" strokeWidth="5" strokeLinecap="round">
        <line x1="80" y1="310" x2="80" y2="372" />
        <line x1="260" y1="310" x2="260" y2="372" />
        <line x1="80" y1="372" x2="260" y2="372" />
      </g>
      <g stroke="var(--sk-navy)" strokeWidth="3" opacity="0.6">
        <line x1="110" y1="310" x2="110" y2="372" />
        <line x1="140" y1="310" x2="140" y2="372" />
        <line x1="170" y1="310" x2="170" y2="372" />
        <line x1="200" y1="310" x2="200" y2="372" />
        <line x1="230" y1="310" x2="230" y2="372" />
      </g>
      {/* Solar module mounted on the railing front */}
      <g>
        <rect x="92" y="314" width="156" height="56" rx="6" fill="var(--sk-primary)" />
        <g stroke="var(--sk-sky-soft)" strokeWidth="2.5" opacity="0.9">
          <line x1="131" y1="316" x2="131" y2="368" />
          <line x1="170" y1="316" x2="170" y2="368" />
          <line x1="209" y1="316" x2="209" y2="368" />
          <line x1="94" y1="342" x2="246" y2="342" />
        </g>
        <rect x="92" y="314" width="156" height="56" rx="6" fill="none" stroke="var(--sk-navy)" strokeWidth="3" />
      </g>
      {/* Energy dots to the house */}
      <g fill="var(--sk-accent)">
        <circle cx="292" cy="330" r="5" />
        <circle cx="312" cy="310" r="4" />
        <circle cx="330" cy="290" r="3" />
      </g>
      {/* Small plant */}
      <g>
        <rect x="286" y="356" width="26" height="20" rx="3" fill="var(--sk-navy)" opacity="0.7" />
        <path
          d="M299 356c0-14-8-20-14-22 2 8 4 12 8 15M299 356c0-14 8-20 14-22-2 8-4 12-8 15"
          stroke="var(--sk-success)"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </svg>
  );
}
