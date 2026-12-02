import React from 'react'

export function HeartIcon({
  size = 14,
  className = '',
  filled = false,
}: {
  size?: number
  className?: string
  filled?: boolean
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Faceted geometric Swiss heart matching Figma Atom / Icon / Heart */}
      <path
        d="M12 20.5L3 11.5V7L7 3H9.5L12 5.5L14.5 3H17L21 7V11.5L12 20.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="miter"
      />
    </svg>
  )
}
