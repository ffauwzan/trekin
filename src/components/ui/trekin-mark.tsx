import type { SVGProps } from "react"

export function TrekinMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 100 100"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      <rect width="100" height="100" fill="#116B4F" />
      <path
        d="M30 30H70L62 40H55V49L52 52.75L45 47.5V40H30Z"
        fill="#F8F4EB"
      />
      <path
        d="M45 53.5L52.8 59.4L70 38V51.4L55.2 70H45Z"
        fill="#F8F4EB"
      />
    </svg>
  )
}
