import TrackedLink from './TrackedLink'
import { showPurchaseLinks } from '@/lib/public/show-presentation.mjs'

// Pass secondaryClassName to make the first link (tickets, when there are any)
// stand out from the rest.
export default function ShowPurchaseLinks({ show, band, className = 'button', secondaryClassName = className }) {
  return showPurchaseLinks(show).map((link, index) => (
    <TrackedLink
      key={link.event}
      className={index === 0 ? className : secondaryClassName}
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      event={link.event}
      band={band}
      showId={show.id}
    >
      {link.label} ↗
    </TrackedLink>
  ))
}
