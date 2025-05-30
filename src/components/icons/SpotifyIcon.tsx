import type { SVGProps } from "react";

export function SpotifyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M8 11.97s2.11-1.05 4.36-.3c2.25.75 4.64.25 4.64.25" />
      <path d="M7.5 15.48s2.89-.9 5.14-.2c2.25.7 5.36.2 5.36.2" />
      <path d="M7 8.52s2.07-1.05 4.32-.3c2.25.75 4.59.25 4.59.25" />
    </svg>
  );
}
