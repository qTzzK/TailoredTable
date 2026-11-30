// The small drawn icons used across the site, admin and invoice pages: one
// 16px grid, one 1.5px rounded stroke, coloured by the surrounding text.
// Always decorative here; the control they sit in carries the label.

type IconName = 'arrow-left' | 'arrow-right' | 'close' | 'external' | 'plus';

const PATHS: Record<IconName, string> = {
  'arrow-left': 'M13.5 8h-11M6.5 4l-4 4 4 4',
  'arrow-right': 'M2.5 8h11M9.5 4l4 4-4 4',
  close: 'M4 4l8 8M12 4l-8 8',
  external: 'M6.5 3.5h-3v9h9v-3M9.5 3.5h3v3M12.5 3.5l-5.5 5.5',
  plus: 'M8 3v10M3 8h10',
};

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
