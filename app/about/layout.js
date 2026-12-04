import { pageMetadata } from '@/lib/public/seo.mjs'
// Server-component layout. Provides per-route metadata since the page itself
// is a 'use client' component and can't export metadata directly.

export const metadata = pageMetadata({"title": "Our Story", "description": "We’re musicians, too. Echo Play Live books four DFW tribute and cover bands out of Fort Worth. Here’s who we are and what we stand for.", "path": "/about"})

export default function AboutLayout({ children }) {
  return children
}
