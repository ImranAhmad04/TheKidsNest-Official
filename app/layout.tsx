import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TheKidsNest - Baby Diapers & Products',
  description: 'Shop premium baby diapers from top brands including Supermom, Avonee, Mina, and more.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="bg-white">
      <body className="font-sans text-foreground">
        {children}
      </body>
    </html>
  )
}
