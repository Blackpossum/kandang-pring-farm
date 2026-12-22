/** First focusable element: lets keyboard users jump past the header. */
export function SkipLink({
  target,
  children,
}: {
  target: string;
  children: string;
}) {
  return (
    <a
      href={`#${target}`}
      className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-pill focus:bg-surface focus:px-4 focus:py-2"
    >
      {children}
    </a>
  );
}
