// ═══════════════════════════════════════════════════════════════
// Iconos SVG inline minimalistas — sin dependencia externa.
// Stroke 1.5 (delgado, estilo Linear/Lucide).
// ═══════════════════════════════════════════════════════════════

import type { SVGProps } from "react";

interface IconProps extends Omit<SVGProps<SVGSVGElement>, "size"> {
  size?: number;
}

const baseProps = (size: number, rest: SVGProps<SVGSVGElement>) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...rest,
});

export const IcoDashboard = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </svg>
);

export const IcoPlus = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IcoEdit = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

export const IcoEye = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

export const IcoBolt = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
  </svg>
);

export const IcoBook = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
  </svg>
);

export const IcoHistory = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
    <path d="M12 7v5l4 2" />
  </svg>
);

export const IcoCopy = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <rect x="9" y="9" width="13" height="13" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

export const IcoSidebar = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M9 3v18" />
  </svg>
);

export const IcoSun = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

export const IcoMoon = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
  </svg>
);

export const IcoChevron = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export const IcoSearch = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const IcoTool = ({ size = 16, ...rest }: IconProps) => (
  <svg {...baseProps(size, rest)}>
    <path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-4 1 1-4 8-8Z" />
    <path d="M3 21l6-6" />
  </svg>
);
