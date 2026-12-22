import Link from 'next/link'
import { Page, Intro } from '@/components/SiteParts'

export default function ShowNotFound() {
  return (
    <Page section="help">
      <Intro eyebrow="Show not found" title="This show isn’t on our calendar.">
        <p>It may have already happened, or the details changed. Here’s where to find the next one.</p>
      </Intro>
      <div className="shell section-bottom button-row">
        <Link className="button" href="/shows">
          See upcoming shows →
        </Link>
        <Link className="text-link" href="/bands">
          Explore the bands →
        </Link>
      </div>
    </Page>
  )
}
