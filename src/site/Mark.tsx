/** The house mark: the counter's take-a-number ticket, a tab with two notches and a punched hole. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path fillRule="evenodd" fill="currentColor"
        d="M5 7h22a2 2 0 0 1 2 2v4.2a2.8 2.8 0 0 0 0 5.6V23a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4.2a2.8 2.8 0 0 0 0-5.6V9a2 2 0 0 1 2-2zM9 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0zM17 11.5h7v2h-7zM17 15h7v2h-7zM17 18.5h5v2h-5z" />
    </svg>
  );
}
