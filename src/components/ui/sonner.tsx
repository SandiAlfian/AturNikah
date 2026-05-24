"use client"

import { Toaster as SonnerToaster } from "sonner"
import { useTheme } from "next-themes"

export function Toaster() {
  const { theme } = useTheme()

  return (
    <SonnerToaster
      theme={theme as "light" | "dark" | "system"}
      position="top-center"
      toastOptions={{
        duration: 3000,
        className: "!font-sans !text-sm !shadow-lg !border !border-border",
      }}
    />
  )
}
