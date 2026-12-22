import './globals.css'
import './design.css'
import './scene.css'
import './scene-brand.css'
import './scene-motion.css'
import './portal-pages.css'
import localFont from 'next/font/local'
import SiteMeasurement from '@/components/SiteMeasurement'
import SiteMotion from '@/components/SiteMotion'
import PageProgress from '@/components/PageProgress'
import { BOOKING_EMAIL } from '@/lib/public/booking.mjs'

import { bandsList } from '@/lib/bands'

const SITE_URL = 'https://echoplay.live'

const cabinet = localFont({
  src: './fonts/CabinetGrotesk-Variable.woff2',
  variable: '--font-cabinet',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
})
const dmSans = localFont({
  src: './fonts/DMSans-Variable.woff2',
  variable: '--font-dm-sans',
  weight: '100 1000',
  style: 'normal',
  display: 'swap',
})

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Echo Play Live | Tribute & Cover Band Management · DFW',
    template: '%s | Echo Play Live',
  },
  description:
    'Four tribute and cover bands out of DFW, run by musicians: So Long Goodnight, The Dick Beldings, Jambi and Elite. Find a show or book a band for your venue, festival or event.',
  authors: [{ name: 'Echo Play Live' }],
  creator: 'Echo Play Live',
  alternates: {
    canonical: '/',
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Echo Play Live',
    images: [{ url: '/opengraph-image.png', width: 1200, height: 630, alt: 'Echo Play Live' }],
    title: 'Echo Play Live | Tribute & Cover Band Management · DFW',
    description:
      'Four tribute and cover bands out of DFW, run by musicians. Find a show or book a band for your venue, festival or event.',
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/opengraph-image.png'],
    title: 'Echo Play Live | Tribute & Cover Band Management · DFW',
    description:
      'Four tribute and cover bands out of DFW, run by musicians. Find a show or book a band for your venue, festival or event.',
  },
  // Pages are indexable by default. Saying "index" here would also print it on
  // the not-found page, next to the "noindex" Next.js adds there.
  robots: {
    googleBot: { 'max-image-preview': 'large', 'max-snippet': -1 },
  },
}

export const viewport = { themeColor: '#11191D' }

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Echo Play Live',
      alternateName: 'EPL',
      url: SITE_URL,
      logo: `${SITE_URL}/logo.png`,
      image: `${SITE_URL}/opengraph-image.png`,
      description: 'Four tribute and cover bands out of DFW, run by musicians.',
      foundingDate: '2023',
      email: BOOKING_EMAIL,
      contactPoint: { '@type': 'ContactPoint', contactType: 'booking', email: BOOKING_EMAIL, areaServed: 'US' },
      founder: { '@type': 'Person', name: 'Evan Ranallo' },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Fort Worth',
        addressRegion: 'TX',
        addressCountry: 'US',
      },
      areaServed: [
        { '@type': 'City', name: 'Fort Worth' },
        { '@type': 'City', name: 'Dallas' },
        { '@type': 'AdministrativeArea', name: 'DFW Metroplex' },
      ],
      makesOffer: { '@type': 'Offer', name: 'Live music booking' },
    },
    ...bandsList.map((band) => ({
      '@type': 'MusicGroup',
      '@id': `${SITE_URL}/bands/${band.slug}#group`,
      name: band.name,
      url: `${SITE_URL}/bands/${band.slug}`,
      description: band.description,
      foundingLocation: { '@type': 'Place', name: 'Fort Worth, TX' },
      genre: band.genre,
      image: [`${SITE_URL}/social/${band.slug}.png`],
      sameAs: [band.social?.facebook, band.social?.instagram, band.social?.bandsintown, band.social?.youtube].filter(
        Boolean,
      ),
      email: band.bookingEmail,
    })),
  ],
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" data-theme="scene-after-hours" className={`${cabinet.variable} ${dmSans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <PageProgress />
        {children}
        <SiteMotion />
        <SiteMeasurement />
      </body>
    </html>
  )
}
