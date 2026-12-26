// Same drawing as public/favicon.svg, which follows the system theme instead of
// the one chosen in the app.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      aria-hidden
      className={className}
    >
      <circle cx="10.5" cy="10.5" r="7.5" />
      <path d="m21.5 21.5-5.7-5.7" />
    </svg>
  );
}
