import React, { useId } from "react";

/**
 * The Somnus mark: a night crescent resting on the teal rule that stands for the citation
 * line under every answer.
 *
 * Ink is `currentColor` and the accent is `var(--accent)`, so one component serves the
 * paper shell and the dark shell without a second file: the theme variables do the work.
 * Below 20px the stroke is thickened, because a 1.9-unit rule turns to mush at favicon size.
 */
interface SomnusMarkProps {
  size?: number;
  className?: string;
  /** Decorative when the wordmark sits next to it. */
  decorative?: boolean;
}

export const SomnusMark: React.FC<SomnusMarkProps> = ({ size = 30, className, decorative = false }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const maskId = `somnus-crescent-${uid || "x"}`;
  const small = size <= 20;

  const outer = small
    ? { cx: 11.5, cy: 11.2, r: 8.4 }
    : { cx: 11.7, cy: 11.6, r: 7.6 };
  const bite = small
    ? { cx: 14, cy: 9.7, r: 7.8 }
    : { cx: 13.9, cy: 10.2, r: 7 };
  const rule = small
    ? { d: "M1.6 21h20.8", width: 2.4 }
    : { d: "M2.6 20.8h18.8", width: 1.9 };

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      className={className}
      role={decorative ? "presentation" : "img"}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : "Somnus"}
      focusable="false"
    >
      <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="black" />
        <circle cx={outer.cx} cy={outer.cy} r={outer.r} fill="white" />
        <circle cx={bite.cx} cy={bite.cy} r={bite.r} fill="black" />
      </mask>
      <rect width="24" height="24" fill="currentColor" mask={`url(#${maskId})`} />
      <path
        d={rule.d}
        stroke="var(--accent)"
        strokeWidth={rule.width}
        strokeLinecap="round"
      />
    </svg>
  );
};

export default SomnusMark;
