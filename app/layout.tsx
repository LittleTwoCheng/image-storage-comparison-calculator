import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Image Storage Cost Calculator',
  description: 'Compare monthly costs for Cloudflare R2, Cloudflare Images, and Supabase Storage',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
