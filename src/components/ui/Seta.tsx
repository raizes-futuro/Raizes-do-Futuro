/** A seta do protótipo (→). Decorativa: o texto do botão já diz a ação. */
export function Seta({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12 H19 M13 6 L19 12 L13 18" />
    </svg>
  );
}
