"use client"

import type React from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      style={
        {
          "--normal-bg": "oklch(0.995 0.002 85)",
          "--normal-text": "oklch(0.2 0.02 250)",
          "--normal-border": "oklch(0.9 0.01 85)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
