/*
 * The document every page on the domain is served inside: the <html> element,
 * the fonts, the stylesheet and the site-wide metadata.
 *
 * The navigation, footer, trackers and chat bubble are *not* here. They are
 * in SiteChrome, which the (site) group's layout puts around its pages, so
 * that a page meant to be framed inside somebody else's website can be served
 * without them. See src/components/layout/site-chrome.tsx.
 */

import type { Metadata } from 'next'
import { Inter, Plus_Jakarta_Sans, DM_Serif_Display } from 'next/font/google'
import './globals.css'
import { OG_IMAGE_URL } from '@/lib/brand-constants'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-sans',
})

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-heading',
  weight: ['400', '500', '600', '700', '800'],
})

const dmSerifDisplay = DM_Serif_Display({
  subsets: ['latin'],
  display: 'swap',
  preload: true,
  variable: '--font-display',
  weight: '400',
  style: ['normal', 'italic'],
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://movesmartrentals.com'),
  title: {
    default: 'MoveSmart Rentals | Full-Service Leasing & Tenant Placement Across Canada and the United States',
    template: '%s | MoveSmart Rentals',
  },
  description:
    'Full-service leasing and tenant placement across Canada and the United States. Strategic pricing, professional marketing, tenant qualification, and lease execution with zero upfront cost. Get your free rental analysis.',
  keywords: ['leasing platform Canada', 'rental leasing services', 'tenant qualification', 'lease execution', 'landlord services', 'leasing services Ontario', 'tenant screening Canada'],
  authors: [{ name: 'MoveSmart Rentals', url: 'https://movesmartrentals.com' }],
  creator: 'MoveSmart Rentals',
  publisher: 'MoveSmart Rentals',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_CA',
    siteName: 'MoveSmart Rentals',
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: 'MoveSmart Rentals - Full-Service Leasing and Tenant Placement Across Canada and the United States',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@MoveSmart',
    creator: '@MoveSmart',
    images: [OG_IMAGE_URL],
  },
  alternates: {
    canonical: '/',
    languages: {
      'en-CA': '/',
      'en-US': '/us/',
      'x-default': '/',
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GSC_VERIFICATION || '',
    other: {
      'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION || '',
    },
  },
  icons: {
    icon: '/icon',
    apple: '/apple-icon',
    shortcut: '/icon',
  },
  manifest: '/manifest.webmanifest',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" suppressHydrationWarning>
      <body className={`${inter.variable} ${plusJakartaSans.variable} ${dmSerifDisplay.variable} font-sans`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}
