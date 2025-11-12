import React from 'react'

export default function KeyButton({ label, className = '', onClick }) {
  return (
    <button className={`btn ${className}`} onClick={() => onClick?.(label)} aria-label={label}>
      {label}
    </button>
  )
}
