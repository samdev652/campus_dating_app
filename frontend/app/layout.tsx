'use client'

import React, { ReactNode } from 'react'
import { ThemeProvider } from 'next-themes'
import { BottomNavigation } from '@/components'
import './globals.css'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>UniMatch Kenya - Find Your Match</title>
        <meta name="description" content="Free campus dating for Kenyan university students" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#7B2FFF" />
      </head>
      <body className="bg-[#0D0A14] text-white">
        <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark">
          {children}
          <BottomNavigation />
        </ThemeProvider>
      </body>
    </html>
  )
}
