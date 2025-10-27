import type React from "react"
import "./globals.css"

export const metadata = {
  title: "DocMask AI - Document Masking & Extraction",
  description: "AI-powered document masking and data extraction system",
  icons: {
    icon: "/favicon.ico",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
