// Ícones SVG do protótipo (decorativos: aria-hidden).

export function LogoIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="9" fill="var(--pri)" />
      <path
        d="M11 29L20 10L29 29M14.6 21.5H25.4"
        fill="none"
        stroke="var(--on)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShieldIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      aria-hidden="true"
      style={{ flex: "none", marginTop: 1 }}
    >
      <path
        d="M9 1.5L15.5 4V8.5C15.5 12.5 12.6 15.4 9 16.5C5.4 15.4 2.5 12.5 2.5 8.5V4ZM6 9L8.2 11.2L12.2 7"
        fill="none"
        stroke="var(--pri)"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ContrastIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1.5A6.5 6.5 0 0 1 8 14.5Z" fill="currentColor" />
    </svg>
  );
}

export function WarningIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" style={{ flex: "none" }}>
      <path
        d="M14 3L26 24H2ZM14 11V17M14 20.5V21"
        fill="none"
        stroke="var(--bad)"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}
