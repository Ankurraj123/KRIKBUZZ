/**
 * Crisp inline SVG country flags so Windows/Linux/macOS all render real flags
 * instead of two-letter ISO fallback text.
 */
export default function TeamFlag({ code = '', shortName = '', size = 'md', className = '' }) {
  const key = String(code || shortName).toUpperCase().replace('-W', '');
  const dims =
    size === 'lg'
      ? 'h-8 w-11 rounded-md'
      : size === 'sm'
        ? 'h-4 w-6 rounded-[3px]'
        : 'h-6 w-9 rounded';

  const wrap = `inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/15 shadow-sm ${dims} ${className}`;

  if (key === 'IND') {
    return (
      <span className={wrap} aria-hidden="true">
        <svg viewBox="0 0 36 24" className="h-full w-full">
          <rect width="36" height="8" fill="#FF9933" />
          <rect y="8" width="36" height="8" fill="#FFFFFF" />
          <rect y="16" width="36" height="8" fill="#138808" />
          <circle cx="18" cy="12" r="3" fill="none" stroke="#000080" strokeWidth="1" />
          <circle cx="18" cy="12" r="0.7" fill="#000080" />
        </svg>
      </span>
    );
  }

  if (key === 'AUS') {
    return (
      <span className={wrap} aria-hidden="true">
        <svg viewBox="0 0 36 24" className="h-full w-full">
          <rect width="36" height="24" fill="#00008B" />
          <rect width="16" height="11" fill="#012169" />
          <path d="M0 0 L16 11 M16 0 L0 11" stroke="#FFF" strokeWidth="2" />
          <path d="M0 0 L16 11 M16 0 L0 11" stroke="#C8102E" strokeWidth="1" />
          <path d="M8 0 V11 M0 5.5 H16" stroke="#FFF" strokeWidth="3.2" />
          <path d="M8 0 V11 M0 5.5 H16" stroke="#C8102E" strokeWidth="1.8" />
          <circle cx="8" cy="17" r="2" fill="#FFF" />
          <circle cx="26" cy="6" r="1.2" fill="#FFF" />
          <circle cx="30" cy="11" r="1.2" fill="#FFF" />
          <circle cx="26" cy="17" r="1.3" fill="#FFF" />
          <circle cx="22" cy="11" r="1.1" fill="#FFF" />
        </svg>
      </span>
    );
  }

  if (key === 'ENG') {
    return (
      <span className={wrap} aria-hidden="true">
        <svg viewBox="0 0 36 24" className="h-full w-full">
          <rect width="36" height="24" fill="#FFFFFF" />
          <path d="M18 0 V24 M0 12 H36" stroke="#CF142B" strokeWidth="4.5" />
        </svg>
      </span>
    );
  }

  if (key === 'NZ') {
    return (
      <span className={wrap} aria-hidden="true">
        <svg viewBox="0 0 36 24" className="h-full w-full">
          <rect width="36" height="24" fill="#00247D" />
          <rect width="16" height="11" fill="#012169" />
          <path d="M0 0 L16 11 M16 0 L0 11" stroke="#FFF" strokeWidth="1.8" />
          <path d="M8 0 V11 M0 5.5 H16" stroke="#FFF" strokeWidth="3" />
          <path d="M8 0 V11 M0 5.5 H16" stroke="#CC142B" strokeWidth="1.6" />
          <circle cx="27" cy="6" r="1.3" fill="#CC142B" stroke="#FFF" strokeWidth="0.4" />
          <circle cx="30" cy="11" r="1.2" fill="#CC142B" stroke="#FFF" strokeWidth="0.4" />
          <circle cx="27" cy="18" r="1.4" fill="#CC142B" stroke="#FFF" strokeWidth="0.4" />
          <circle cx="23" cy="11" r="1.2" fill="#CC142B" stroke="#FFF" strokeWidth="0.4" />
        </svg>
      </span>
    );
  }

  if (key === 'SA') {
    return (
      <span className={wrap} aria-hidden="true">
        <svg viewBox="0 0 36 24" className="h-full w-full">
          <rect width="36" height="12" fill="#E03C31" />
          <rect y="12" width="36" height="12" fill="#001489" />
          <path d="M0 0 L15 12 L0 24 Z" fill="#000" />
          <path d="M0 2 L12 12 L0 22" fill="none" stroke="#FFB81C" strokeWidth="2.2" />
          <path d="M0 0 L16 12 H36 M0 24 L16 12" fill="none" stroke="#007749" strokeWidth="4.2" />
        </svg>
      </span>
    );
  }

  if (key === 'BAN') {
    return (
      <span className={wrap} aria-hidden="true">
        <svg viewBox="0 0 36 24" className="h-full w-full">
          <rect width="36" height="24" fill="#006A4E" />
          <circle cx="16" cy="12" r="6" fill="#F42A41" />
        </svg>
      </span>
    );
  }

  if (key === 'PAK') {
    return (
      <span className={wrap} aria-hidden="true">
        <svg viewBox="0 0 36 24" className="h-full w-full">
          <rect width="36" height="24" fill="#01411C" />
          <rect width="9" height="24" fill="#FFFFFF" />
          <circle cx="22.5" cy="12" r="5.5" fill="#FFFFFF" />
          <circle cx="24" cy="11" r="4.6" fill="#01411C" />
        </svg>
      </span>
    );
  }

  if (key === 'SL') {
    return (
      <span className={wrap} aria-hidden="true">
        <svg viewBox="0 0 36 24" className="h-full w-full">
          <rect width="36" height="24" fill="#FFBE29" />
          <rect x="2" y="2" width="5" height="20" fill="#00534E" />
          <rect x="7" y="2" width="5" height="20" fill="#EB7400" />
          <rect x="14" y="2" width="20" height="20" fill="#8D153A" />
        </svg>
      </span>
    );
  }

  if (key === 'WI') {
    return (
      <span className={wrap} aria-hidden="true">
        <svg viewBox="0 0 36 24" className="h-full w-full">
          <rect width="36" height="24" fill="#7B002C" />
          <circle cx="18" cy="12" r="5" fill="#FCD116" opacity="0.9" />
        </svg>
      </span>
    );
  }

  return (
    <span
      className={`${wrap} bg-slate-800 font-mono text-[10px] font-bold text-slate-200`}
      aria-hidden="true"
    >
      {key.slice(0, 3) || 'CRK'}
    </span>
  );
}
