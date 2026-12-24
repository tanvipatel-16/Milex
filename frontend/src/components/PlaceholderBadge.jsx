export default function PlaceholderBadge({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded bg-amber-100/95 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-900 shadow-sm ring-1 ring-amber-300 ${className}`}
      title="Placeholder image — replace with a real site photo"
    >
      Placeholder Photo
    </span>
  );
}
