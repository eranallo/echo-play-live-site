import FanSignup from '@/components/FanSignup'
import { Page, Intro } from '@/components/SiteParts'
import { pageMetadata } from '@/lib/public/seo.mjs'

// A placeholder until there's something to sell, so it stays out of Google and
// the sitemap. When the store opens, drop noindex, add /merch to app/sitemap.js
// and consider a spot in the main menu.
export const metadata = pageMetadata({
  title: 'Merch',
  description: 'Merch for the Echo Play Live bands is coming soon.',
  path: '/merch',
  noindex: true,
})

export default function MerchPage() {
  return (
    <Page section="merch">
      <Intro eyebrow="Merch" title="Coming soon.">
        <p>We’re working out what to make for each band. When it’s ready, you’ll find it here.</p>
      </Intro>
      <FanSignup
        heading="Want to know when it’s ready?"
        intro="Join the email list and pick your bands. We’ll let you know when merch is up, along with new shows."
      />
    </Page>
  )
}
